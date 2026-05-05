/**
 * Contact Form API Endpoint
 * Handles contact form submissions and sends emails via SMTP.
 */
import nodemailer from 'nodemailer'

interface ContactFormData {
  firstName: string
  lastName: string
  email: string
  phone?: string
  subject: string
  message: string
}

export default defineEventHandler(async (event) => {
  if (event.node.req.method !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }

  try {
    const rawBody = await new Promise<string>((resolve, reject) => {
      let data = ''
      event.node.req.on('data', (chunk: Buffer) => { data += chunk.toString() })
      event.node.req.on('end', () => resolve(data))
      event.node.req.on('error', reject)
    })

    if (!rawBody) {
      throw createError({ statusCode: 400, message: 'Request body is empty. Please try again.' })
    }

    let body: ContactFormData
    try {
      body = JSON.parse(rawBody)
    } catch {
      throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
    }

    if (!body.firstName || !body.lastName || !body.email || !body.subject || !body.message) {
      throw createError({ statusCode: 400, message: 'Missing required fields. Please fill in all required information.' })
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(body.email)) {
      throw createError({ statusCode: 400, message: 'Invalid email address format.' })
    }

    const smtpHost = process.env.SMTP_HOST
    const smtpPort = parseInt(process.env.SMTP_PORT || '587')
    const smtpSecure = process.env.SMTP_SECURE === 'true'
    const smtpRequireTLS = process.env.SMTP_REQUIRE_TLS === 'true'
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const smtpFrom = process.env.SMTP_FROM || smtpUser
    const contactEmail = (process.env.CONTACT_EMAIL || 'dragonelectronicsmarketing@gmail.com')
      .split(',')
      .map(e => e.trim())
      .filter(Boolean)
    const noReplyFrom = process.env.SMTP_NOREPLY || `"Dragon Electronics" <noreply@dragonelectronics.mu>`
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'

    if (!smtpHost || !smtpUser || !smtpPass) {
      console.warn('SMTP not configured — contact form submission logged only:', {
        from: `${body.firstName} ${body.lastName}`,
        email: body.email,
        subject: body.subject,
        timestamp: new Date().toISOString()
      })
      return {
        success: true,
        message: 'Thank you! Your message has been sent successfully. Our team will get back to you as soon as possible. Messages received during weekends or public holidays will be addressed on the next business day.'
      }
    }

    const now = new Date()
    const submittedAt = now.toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })

    const emailSubject = `Contact Form: ${body.subject}`

    const emailHtml = `
      <h2 style="color:#CC0044;">New Contact Form Submission</h2>

      <table style="border-collapse:collapse;width:100%;max-width:600px;margin-bottom:20px;">
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;width:180px;">Name</td><td style="padding:8px;border:1px solid #ddd;">${body.firstName} ${body.lastName}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Email</td><td style="padding:8px;border:1px solid #ddd;"><a href="mailto:${body.email}">${body.email}</a></td></tr>
        ${body.phone ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Phone</td><td style="padding:8px;border:1px solid #ddd;"><a href="tel:${body.phone}">${body.phone}</a></td></tr>` : ''}
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Subject</td><td style="padding:8px;border:1px solid #ddd;">${body.subject}</td></tr>
      </table>

      <h3>Message</h3>
      <div style="padding:12px;border:1px solid #ddd;background:#f9f9f9;margin-bottom:20px;white-space:pre-wrap;">${body.message}</div>

      <p style="margin-top:30px;color:#999;font-size:11px;border-top:1px solid #eee;padding-top:10px;">
        Submitted via ${siteName} on ${submittedAt}
      </p>
    `

    const emailText = `
New Contact Form Submission

Name: ${body.firstName} ${body.lastName}
Email: ${body.email}
${body.phone ? `Phone: ${body.phone}\n` : ''}Subject: ${body.subject}

Message:
${body.message}

---
Submitted via ${siteName} on ${submittedAt}
`

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      requireTLS: smtpRequireTLS,
      auth: { user: smtpUser, pass: smtpPass }
    })

    // Internal notification email
    try {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: contactEmail,
        subject: emailSubject,
        text: emailText,
        html: emailHtml,
        replyTo: body.email
      })
      console.log('Contact form email sent:', { messageId: info.messageId, to: contactEmail, accepted: info.accepted, rejected: info.rejected })
    } catch (mailError: any) {
      console.error('Contact form internal email failed:', mailError?.message)
    }

    // Customer confirmation email
    const confirmationHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">
        <tr>
          <td style="background:#CC0044;padding:20px 32px;">
            <p style="margin:0;color:#ffffff;font-size:16px;font-weight:bold;letter-spacing:0.5px;">Dragon Electronics</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;color:#333333;font-size:15px;line-height:1.7;">
            <p style="margin:0 0 16px;">Hello ${body.firstName} ${body.lastName},</p>
            <p style="margin:0 0 16px;">Thank you for reaching out to Dragon Electronics. We have received your message and our team will get back to you as soon as possible.</p>
            <p style="margin:0 0 16px;">Messages received during weekends or public holidays will be addressed on the next business day.</p>
            <p style="margin:24px 0 0;">Thank you and Best Regards,<br>
            <strong>Dragon Electronics Team</strong><br>
            <a href="tel:+23059611888" style="color:#CC0044;text-decoration:none;">+230 5961-1888</a></p>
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

    const confirmationText = `Hello ${body.firstName} ${body.lastName},\n\nThank you for reaching out to Dragon Electronics. We have received your message and our team will get back to you as soon as possible.\n\nMessages received during weekends or public holidays will be addressed on the next business day.\n\nThank you and Best Regards,\nDragon Electronics Team\n+230 5961-1888\nDragon Electronics | OUR PROMISE THE SERVICE`

    try {
      await transporter.sendMail({
        from: noReplyFrom,
        sender: smtpUser,
        envelope: {
          from: smtpUser,
          to: body.email
        },
        to: body.email,
        subject: `We've received your message — ${body.subject}`,
        text: confirmationText,
        html: confirmationHtml
      })
      console.log('Contact confirmation email sent to customer:', body.email)
    } catch (mailError: any) {
      console.error('Contact confirmation email failed:', mailError?.message)
    }

    return {
      success: true,
      message: 'Thank you! Your message has been sent successfully. Our team will get back to you as soon as possible. Messages received during weekends or public holidays will be addressed on the next business day.'
    }

  } catch (error: any) {
    if (error.statusCode) throw error

    console.error('Contact form error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to process contact form submission. Please try again later.'
    })
  }
})
