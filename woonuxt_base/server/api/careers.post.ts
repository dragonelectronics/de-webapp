/**
 * Careers Form API Endpoint
 * Handles job application submissions with file attachments via SMTP
 */
import nodemailer from 'nodemailer'

interface Attachment {
  filename: string
  content: string // base64 encoded
  contentType: string
}

interface CareerFormData {
  fullName: string
  email: string
  phone: string
  position: string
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
    const body = await readBody<CareerFormData>(event)

    // Validate required fields
    if (!body.fullName || !body.email || !body.phone || !body.position) {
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

    // Validate attachments
    if (!body.attachments || body.attachments.length === 0) {
      throw createError({
        statusCode: 400,
        message: 'Please upload at least one document (CV).'
      })
    }

    // Validate file sizes (10MB max per file)
    const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB in bytes
    for (const attachment of body.attachments) {
      // Base64 increases size by ~33%, so we check the decoded size
      const decodedSize = (attachment.content.length * 3) / 4
      if (decodedSize > MAX_FILE_SIZE) {
        throw createError({
          statusCode: 400,
          message: `File "${attachment.filename}" exceeds the 10MB size limit.`
        })
      }
    }

    // Get SMTP config from environment
    const smtpHost = process.env.SMTP_HOST
    const smtpPort = parseInt(process.env.SMTP_PORT || '587')
    const smtpSecure = process.env.SMTP_SECURE === 'true'
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const smtpFrom = process.env.SMTP_FROM || smtpUser
    const careersEmail = process.env.CAREERS_EMAIL || process.env.CONTACT_EMAIL || 'marketing.3@dragonelectronics.net'
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'

    // Check if SMTP is configured
    if (!smtpHost || !smtpUser || !smtpPass) {
      console.error('SMTP not configured. Missing SMTP_HOST, SMTP_USER, or SMTP_PASS environment variables.')
      
      // Log the submission for manual processing
      console.log('Career application received (SMTP not configured):', {
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        position: body.position,
        attachments: body.attachments.map(a => a.filename),
        timestamp: new Date().toISOString()
      })

      // Still return success but log the issue
      return {
        success: true,
        message: 'Application received. We will review and contact you soon.'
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

    // Format email content
    const emailSubject = `Job Application: ${body.position} - ${body.fullName}`
    const emailHtml = `
      <h2>New Job Application</h2>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Position</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.position}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Full Name</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.fullName}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Email</td>
          <td style="padding: 8px; border: 1px solid #ddd;"><a href="mailto:${body.email}">${body.email}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Phone</td>
          <td style="padding: 8px; border: 1px solid #ddd;"><a href="tel:${body.phone}">${body.phone}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">Attachments</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${body.attachments.map(a => a.filename).join(', ')}</td>
        </tr>
      </table>
      <p style="margin-top: 20px; color: #666; font-size: 12px;">
        This application was submitted via the ${siteName} careers page on ${new Date().toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })}.
      </p>
    `

    const emailText = `
New Job Application

Position: ${body.position}
Full Name: ${body.fullName}
Email: ${body.email}
Phone: ${body.phone}

Attachments: ${body.attachments.map(a => a.filename).join(', ')}

---
This application was submitted via the ${siteName} careers page.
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
      to: careersEmail,
      subject: emailSubject,
      text: emailText,
      html: emailHtml,
      replyTo: body.email,
      attachments: mailAttachments
    })

    // Log successful submission
    console.log('Career application sent successfully:', {
      fullName: body.fullName,
      email: body.email,
      position: body.position,
      timestamp: new Date().toISOString()
    })

    // Return success response
    return {
      success: true,
      message: 'Thank you for your application! We will review your CV and contact you if your profile matches our requirements.'
    }
  } catch (error: any) {
    // Handle known errors
    if (error.statusCode) {
      throw error
    }

    console.error('Career form error:', error)
    
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to submit application. Please try again later.'
    })
  }
})
