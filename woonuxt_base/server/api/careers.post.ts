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
  if (event.node.req.method !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }

  try {
    const body = await readBody<CareerFormData>(event)

    // --- Validation ---
    if (!body.fullName || !body.email || !body.phone || !body.position) {
      throw createError({ statusCode: 400, message: 'Missing required fields. Please fill in all required information.' })
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(body.email)) {
      throw createError({ statusCode: 400, message: 'Invalid email address format.' })
    }

    if (!body.attachments || body.attachments.length === 0) {
      throw createError({ statusCode: 400, message: 'Please upload at least one document (CV).' })
    }

    const MAX_FILE_SIZE = 10 * 1024 * 1024
    for (const attachment of body.attachments) {
      const decodedSize = (attachment.content.length * 3) / 4
      if (decodedSize > MAX_FILE_SIZE) {
        throw createError({ statusCode: 400, message: `File "${attachment.filename}" exceeds the 10MB size limit.` })
      }
    }

    // --- SMTP config ---
    const smtpHost = process.env.SMTP_HOST
    const smtpPort = parseInt(process.env.SMTP_PORT || '587')
    const smtpSecure = process.env.SMTP_SECURE === 'true'
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const smtpFrom = process.env.SMTP_FROM || smtpUser
    // Split comma-separated addresses into an array so Nodemailer handles each recipient correctly
    const careersEmail = (process.env.CAREERS_EMAIL || process.env.CONTACT_EMAIL || 'hr@dragonelectronics.net')
      .split(',')
      .map(e => e.trim())
      .filter(Boolean)
    const noReplyFrom = process.env.SMTP_NOREPLY || `"Dragon Electronics" <noreply@dragonelectronics.mu>`
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'
    const now = new Date()
    const submittedAt = now.toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })

    if (!smtpHost || !smtpUser || !smtpPass) {
      console.warn('SMTP not configured — application logged only:', {
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        position: body.position,
        attachments: body.attachments.map(a => a.filename),
        timestamp: now.toISOString()
      })
      return { success: true, message: 'Application received. We will review and contact you soon.' }
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: { user: smtpUser, pass: smtpPass }
    })

    const emailSubject = `[Careers] Job Application: ${body.position} – ${body.fullName}`
    const emailHtml = `
      <h2 style="color:#CC0044;">New Job Application</h2>
      <table style="border-collapse:collapse;width:100%;max-width:600px;margin-bottom:20px;">
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;width:180px;">Position</td><td style="padding:8px;border:1px solid #ddd;">${body.position}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Full Name</td><td style="padding:8px;border:1px solid #ddd;">${body.fullName}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Email</td><td style="padding:8px;border:1px solid #ddd;"><a href="mailto:${body.email}">${body.email}</a></td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Phone</td><td style="padding:8px;border:1px solid #ddd;"><a href="tel:${body.phone}">${body.phone}</a></td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Attachments</td><td style="padding:8px;border:1px solid #ddd;">${body.attachments.map(a => a.filename).join(', ')}</td></tr>
      </table>
      <p style="margin-top:20px;color:#999;font-size:11px;border-top:1px solid #eee;padding-top:10px;">
        Submitted via ${siteName} careers page on ${submittedAt}
      </p>
    `

    const emailText = `New Job Application\n\nPosition: ${body.position}\nFull Name: ${body.fullName}\nEmail: ${body.email}\nPhone: ${body.phone}\nAttachments: ${body.attachments.map(a => a.filename).join(', ')}\n\n---\nSubmitted via ${siteName} careers page on ${submittedAt}`

    const mailAttachments = body.attachments.map(attachment => ({
      filename: attachment.filename,
      content: Buffer.from(attachment.content, 'base64'),
      contentType: attachment.contentType
    }))

    // --- Internal notification with CV attachments ---
    // TEMP DEBUG: attachments disabled to test whether the recipient server is stripping them
    try {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: careersEmail,
        subject: emailSubject,
        text: emailText,
        html: emailHtml,
        replyTo: body.email,
        // attachments: mailAttachments
      })
      console.log('Career application email sent:', { messageId: info.messageId, to: careersEmail, accepted: info.accepted, rejected: info.rejected })
    } catch (mailError: any) {
      console.error('Career application email failed:', mailError?.message)
    }

    // --- Applicant confirmation ---
    const confirmationHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">
        <tr>
          <td style="background:#CC0044;padding:20px 32px;">
            <p style="margin:0;color:#ffffff;font-size:16px;font-weight:bold;letter-spacing:0.5px;">Dragon Electronics – Careers</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;color:#333333;font-size:15px;line-height:1.7;">
            <p style="margin:0 0 16px;">Hello ${body.fullName},</p>
            <p style="margin:0 0 16px;">Thank you for your application for the position of <strong>${body.position}</strong>. We have received your documents and will review your profile.</p>
            <p style="margin:0 0 16px;">If your application meets our current requirements, we will get in touch with you shortly.</p>
            <p style="margin:24px 0 0;">Thank you and Best Regards,<br>
            <strong>Dragon Electronics HR Team</strong></p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9f9f9;padding:16px 32px;border-top:1px solid #eeeeee;">
            <p style="margin:0;font-size:12px;color:#999999;font-style:italic;">Dragon Electronics | OUR PROMISE THE SERVICE</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`

    try {
      await transporter.sendMail({
        from: noReplyFrom,
        to: body.email,
        subject: 'Your application at Dragon Electronics',
        text: `Hello ${body.fullName},\n\nThank you for your application for the position of ${body.position}. We have received your documents and will review your profile.\n\nIf your application meets our current requirements, we will get in touch with you shortly.\n\nBest Regards,\nDragon Electronics HR Team`,
        html: confirmationHtml
      })
      console.log('Confirmation email sent to applicant:', body.email)
    } catch (mailError: any) {
      console.error('Confirmation email failed:', mailError?.message)
    }

    console.log('Career application processed:', {
      fullName: body.fullName,
      email: body.email,
      position: body.position,
      timestamp: now.toISOString()
    })

    return {
      success: true,
      message: 'Thank you for your application! We will review your CV and contact you if your profile matches our requirements.'
    }

  } catch (error: any) {
    if (error.statusCode) throw error

    console.error('Career form error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to submit application. Please try again later.'
    })
  }
})
