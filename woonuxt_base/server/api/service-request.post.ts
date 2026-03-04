/**
 * Service Request API Endpoint
 * Handles service request submissions with file attachments via SMTP
 */
import nodemailer from 'nodemailer'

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
  address: string
  phoneNumber: string
  alternativePhone: string
  productType: string
  model: string
  serialNumber: string
  dateOfPurchase: string
  faultDescription: string
  warrantyStatus: string
  previousRepair: string
  preferredDate: string
  preferredTime: string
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

  try {
    // Get form data from request body
    const body = await readBody<ServiceRequestData>(event)

    // Validate required fields
    if (
      !body.firstName || 
      !body.lastName || 
      !body.email || 
      !body.address ||
      !body.phoneNumber ||
      !body.alternativePhone ||
      !body.productType ||
      !body.model ||
      !body.serialNumber ||
      !body.dateOfPurchase ||
      !body.faultDescription ||
      !body.warrantyStatus ||
      !body.previousRepair ||
      !body.preferredDate ||
      !body.preferredTime
    ) {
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

    // Validate attachments - at least one required
    if (!body.attachments || body.attachments.length === 0) {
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

    // Validate date is not in the past
    const selectedDate = new Date(body.preferredDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (selectedDate < today) {
      throw createError({
        statusCode: 400,
        message: 'Preferred date cannot be in the past.'
      })
    }

    // Validate date is not a weekend (business days only)
    const dayOfWeek = selectedDate.getDay()
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      throw createError({
        statusCode: 400,
        message: 'Please select a business day (Monday-Friday) for your appointment.'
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
        preferredDate: body.preferredDate,
        preferredTime: body.preferredTime,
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
    const emailSubject = `Service Request: ${body.productType} - ${body.model}`
    const emailHtml = `
      <h2>New Service Request</h2>
      
      <h3>Customer Information</h3>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px; margin-bottom: 20px;">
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
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Warranty Status</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.warrantyStatus}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Previous Repair</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.previousRepair}</td>
        </tr>
      </table>

      <h3>Issue Description</h3>
      <div style="padding: 12px; border: 1px solid #ddd; background: #f9f9f9; margin-bottom: 20px; white-space: pre-wrap;">${body.faultDescription}</div>

      <h3>Preferred Appointment</h3>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px; margin-bottom: 20px;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold; width: 180px;">Date</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.preferredDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Time Slot</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.preferredTime}</td>
        </tr>
      </table>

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
New Service Request

CUSTOMER INFORMATION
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
Warranty Status: ${body.warrantyStatus}
Previous Repair: ${body.previousRepair}

ISSUE DESCRIPTION
${body.faultDescription}

PREFERRED APPOINTMENT
Date: ${body.preferredDate}
Time Slot: ${body.preferredTime}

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
      preferredDate: body.preferredDate,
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
