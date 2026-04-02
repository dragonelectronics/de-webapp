/**
 * Service Request API Endpoint
 * Handles service request submissions with file attachments via SMTP
 */
import nodemailer from 'nodemailer'

// In-memory rate limiter — resets on server restart, sufficient for low-traffic service forms
const rateLimitStore = new Map<string, number[]>()
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000 // 15 minutes

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const recent = (rateLimitStore.get(ip) || []).filter(t => t > windowStart)
  if (recent.length >= RATE_LIMIT_MAX) return true
  recent.push(now)
  rateLimitStore.set(ip, recent)
  return false
}

interface Attachment {
  filename: string
  content: string // base64 encoded
  contentType: string
  type: 'label' | 'media'
}

interface ServiceRequestData {
  firstName: string
  lastName: string
  email: string
  address?: string
  phoneNumber: string
  alternativePhone: string
  productType: string
  model: string
  serialNumber?: string
  dateOfPurchase: string
  faultDescription?: string
  errorCode?: string
  requestType: 'appointment' | 'collection'
  attachments: Attachment[]
}

export default defineEventHandler(async (event) => {
  // Only allow POST requests
  if (event.node.req.method !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  // Rate limiting — 5 submissions per IP per 15 minutes
  const clientIp = (getHeader(event, 'x-forwarded-for') || '').split(',')[0].trim()
    || event.node.req.socket?.remoteAddress
    || 'unknown'

  if (isRateLimited(clientIp)) {
    throw createError({
      statusCode: 429,
      message: 'Too many requests. Please wait 15 minutes before submitting another service request.'
    })
  }

  try {
    // Get form data from request body
    const body = await readBody<ServiceRequestData>(event)

    // Validate required fields
    const missingBase = !body.firstName || !body.lastName || !body.email || !body.phoneNumber || !body.productType || !body.model || !body.requestType
    const missingCollectionFields = body.requestType === 'collection' && (!body.address || !body.faultDescription)
    if (missingBase || missingCollectionFields) {
      throw createError({
        statusCode: 400,
        message: 'Missing required fields. Please fill in all required information.'
      })
    }

    // Validate email format
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(body.email)) {
      throw createError({
        statusCode: 400,
        message: 'Invalid email address format.'
      })
    }

    // Validate attachments - required for in-home service, optional for carry-in
    if (body.requestType === 'collection' && (!body.attachments || body.attachments.length === 0)) {
      throw createError({
        statusCode: 400,
        message: 'Please upload at least one attachment (label picture or photo/video).'
      })
    }

    // Validate file sizes (10MB for labels, 20MB for media)
    const MAX_LABEL_FILE_SIZE = 10 * 1024 * 1024 // 10MB in bytes
    const MAX_MEDIA_FILE_SIZE = 20 * 1024 * 1024 // 20MB in bytes
    
    for (const attachment of body.attachments) {
      // Base64 increases size by ~33%, so we check the decoded size
      const decodedSize = (attachment.content.length * 3) / 4
      const maxSize = attachment.type === 'label' ? MAX_LABEL_FILE_SIZE : MAX_MEDIA_FILE_SIZE
      const maxSizeMB = attachment.type === 'label' ? 10 : 20
      
      if (decodedSize > maxSize) {
        throw createError({
          statusCode: 400,
          message: `File "${attachment.filename}" exceeds the ${maxSizeMB}MB size limit.`
        })
      }
    }

    // Validate file counts per type
    const MAX_LABEL_FILES = 3
    const MAX_MEDIA_FILES = 5
    const labelCount = body.attachments.filter(a => a.type === 'label').length
    const mediaCount = body.attachments.filter(a => a.type === 'media').length

    if (labelCount > MAX_LABEL_FILES) {
      throw createError({ statusCode: 400, message: `Too many label files. Maximum ${MAX_LABEL_FILES} allowed.` })
    }
    if (mediaCount > MAX_MEDIA_FILES) {
      throw createError({ statusCode: 400, message: `Too many media files. Maximum ${MAX_MEDIA_FILES} allowed.` })
    }

    // Validate total attachment size (30MB cap)
    const MAX_TOTAL_ATTACHMENT_SIZE = 30 * 1024 * 1024
    const totalAttachmentSize = body.attachments.reduce((sum, a) => sum + (a.content.length * 3) / 4, 0)
    if (totalAttachmentSize > MAX_TOTAL_ATTACHMENT_SIZE) {
      throw createError({
        statusCode: 400,
        message: 'Total attachment size exceeds the 30MB limit. Please reduce the number or size of your files.'
      })
    }

    // Get SMTP config from environment
    const smtpHost = process.env.SMTP_HOST
    const smtpPort = parseInt(process.env.SMTP_PORT || '587')
    const smtpSecure = process.env.SMTP_SECURE === 'true'
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const smtpFrom = process.env.SMTP_FROM || smtpUser
    const serviceEmail = process.env.SERVICE_EMAIL || process.env.CONTACT_EMAIL || 'service@dragonelectronics.net'
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'

    // Check if SMTP is configured
    if (!smtpHost || !smtpUser || !smtpPass) {
      console.error('SMTP not configured. Missing SMTP_HOST, SMTP_USER, or SMTP_PASS environment variables.')
      
      // Log the submission for manual processing
      console.log('Service request received (SMTP not configured):', {
        customer: `${body.firstName} ${body.lastName}`,
        email: body.email,
        phone: body.phoneNumber,
        productType: body.productType,
        model: body.model,
        attachments: body.attachments.map(a => `${a.filename} (${a.type})`),
        timestamp: new Date().toISOString()
      })

      // Still return success but log the issue
      return {
        success: true,
        message: 'Service request received. Our team will contact you within 24-48 hours.'
      }
    }

    // Create SMTP transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    })

    // Separate attachments by type
    const labelFiles = body.attachments.filter(a => a.type === 'label')
    const mediaFiles = body.attachments.filter(a => a.type === 'media')

    // Format email content
    const requestTypeLabel = body.requestType === 'appointment' ? 'Service Appointment (Carry-In)' : 'Home Collection (Team Pickup)'
    const emailSubject = `[${body.requestType === 'appointment' ? 'Appointment' : 'Collection'}] Service Request: ${body.productType} - ${body.model}`
    const emailHtml = `
      <h2>New Service Request — ${requestTypeLabel}</h2>
      
      <h3>Customer Information</h3>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px; margin-bottom: 20px;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold; width: 180px;">Service Type</td>
          <td style="padding: 8px; border: 1px solid #ddd;"><strong>${requestTypeLabel}</strong></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold; width: 180px;">Name</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.firstName} ${body.lastName}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Email</td>
          <td style="padding: 8px; border: 1px solid #ddd;"><a href="mailto:${body.email}">${body.email}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Phone Number</td>
          <td style="padding: 8px; border: 1px solid #ddd;"><a href="tel:${body.phoneNumber}">${body.phoneNumber}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Alternative Phone</td>
          <td style="padding: 8px; border: 1px solid #ddd;"><a href="tel:${body.alternativePhone}">${body.alternativePhone}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Address</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.address.replace(/\n/g, '<br>')}</td>
        </tr>
      </table>

      <h3>Product Information</h3>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px; margin-bottom: 20px;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold; width: 180px;">Product Type</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.productType}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Model</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.model}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Serial Number</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.serialNumber}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Date of Purchase</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.dateOfPurchase}</td>
        </tr>
      </table>

      <h3>Issue Description</h3>
      <div style="padding: 12px; border: 1px solid #ddd; background: #f9f9f9; margin-bottom: 20px; white-space: pre-wrap;">${body.faultDescription}</div>
      ${body.errorCode ? `<p style="margin-bottom: 20px;"><strong>Error Code:</strong> ${body.errorCode}</p>` : ''}

      <h3>Attachments</h3>
      <ul>
        ${labelFiles.length > 0 ? `<li><strong>Label Pictures:</strong> ${labelFiles.map(f => f.filename).join(', ')}</li>` : ''}
        ${mediaFiles.length > 0 ? `<li><strong>Photos/Videos:</strong> ${mediaFiles.map(f => f.filename).join(', ')}</li>` : ''}
      </ul>

      <p style="margin-top: 30px; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 10px;">
        This service request was submitted via the ${siteName} website on ${new Date().toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })}.
      </p>
    `

    const emailText = `
New Service Request — ${requestTypeLabel}

CUSTOMER INFORMATION
Service Type: ${requestTypeLabel}
Name: ${body.firstName} ${body.lastName}
Email: ${body.email}
Phone Number: ${body.phoneNumber}
Alternative Phone: ${body.alternativePhone}
Address: ${body.address}

PRODUCT INFORMATION
Product Type: ${body.productType}
Model: ${body.model}
Serial Number: ${body.serialNumber}
Date of Purchase: ${body.dateOfPurchase}

ISSUE DESCRIPTION
${body.faultDescription}
${body.errorCode ? `\nError Code: ${body.errorCode}` : ''}

ATTACHMENTS
${labelFiles.length > 0 ? `Label Pictures: ${labelFiles.map(f => f.filename).join(', ')}` : ''}
${mediaFiles.length > 0 ? `Photos/Videos: ${mediaFiles.map(f => f.filename).join(', ')}` : ''}

---
This service request was submitted via the ${siteName} website.
`

    // Prepare attachments for nodemailer
    const mailAttachments = body.attachments.map(attachment => ({
      filename: attachment.filename,
      content: Buffer.from(attachment.content, 'base64'),
      contentType: attachment.contentType
    }))

    // Send email
    await transporter.sendMail({
      from: smtpFrom,
      to: serviceEmail,
      subject: emailSubject,
      text: emailText,
      html: emailHtml,
      replyTo: body.email,
      attachments: mailAttachments
    })

    // Log successful submission
    console.log('Service request sent successfully:', {
      customer: `${body.firstName} ${body.lastName}`,
      email: body.email,
      productType: body.productType,
      model: body.model,
      timestamp: new Date().toISOString()
    })

    // Return success response
    return {
      success: true,
      message: 'Thank you! Your service request has been submitted successfully. Our service team will contact you within 24-48 hours to confirm your appointment.'
    }
  } catch (error: any) {
    // Handle known errors
    if (error.statusCode) {
      throw error
    }

    console.error('Service request error:', error)
    
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to submit service request. Please try again later.'
    })
  }
})
