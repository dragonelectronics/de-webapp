import nodemailer from 'nodemailer'

/**
 * Sends the newsletter welcome email. Failures are logged only — signup already succeeded.
 */
export async function sendNewsletterWelcomeEmail(to: string, unsubscribeUrl: string): Promise<void> {
  const smtpHost = process.env.SMTP_HOST
  const smtpPort = parseInt(process.env.SMTP_PORT || '587')
  const smtpSecure = process.env.SMTP_SECURE === 'true'
  const smtpRequireTLS = process.env.SMTP_REQUIRE_TLS === 'true'
  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS
  const noReplyFrom = process.env.SMTP_NOREPLY || `"Dragon Electronics" <noreply@dragonelectronics.mu>`

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn('SMTP not configured — newsletter welcome email skipped for:', to)
    return
  }

  const subject = 'Welcome to Dragon Electronics! 🎉'

  const text = `Welcome to the Dragon Electronics Family!

Thank you for subscribing to our newsletter! We're delighted to have you with us.

For over 60 years, Dragon Electronics has been bringing world-renowned brands, innovative technology, and reliable service to homes across Mauritius.

At Dragon Electronics, we're committed to delivering more than just quality products. We're here to provide the service and support you can count on.

Our Promise: The Service.

We're excited to keep you connected!

Warm regards,
The Dragon Electronics Team

---
You're receiving this email because you subscribed to the Dragon Electronics newsletter.
Unsubscribe: ${unsubscribeUrl}`

  const html = `<!DOCTYPE html>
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
            <h1 style="margin:0 0 16px;font-size:22px;color:#111111;">Welcome to the Dragon Electronics Family!</h1>
            <p style="margin:0 0 16px;">Thank you for subscribing to our newsletter! We're delighted to have you with us.</p>
            <p style="margin:0 0 16px;">For over 60 years, Dragon Electronics has been bringing world-renowned brands, innovative technology, and reliable service to homes across Mauritius.</p>
            <p style="margin:0 0 16px;">At Dragon Electronics, we're committed to delivering more than just quality products. We're here to provide the service and support you can count on.</p>
            <p style="margin:0 0 16px;"><strong>Our Promise: The Service.</strong></p>
            <p style="margin:0 0 16px;">We're excited to keep you connected!</p>
            <p style="margin:24px 0 0;">Warm regards,<br><strong>The Dragon Electronics Team</strong></p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9f9f9;padding:16px 32px;border-top:1px solid #eeeeee;">
            <p style="margin:0;font-size:12px;color:#999999;line-height:1.5;">
              You're receiving this email because you subscribed to the Dragon Electronics newsletter.
              <a href="${unsubscribeUrl}" style="color:#CC0044;">Click here to unsubscribe</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    requireTLS: smtpRequireTLS,
    auth: { user: smtpUser, pass: smtpPass },
  })

  await transporter.sendMail({
    from: noReplyFrom,
    sender: smtpUser,
    envelope: { from: smtpUser, to },
    to,
    subject,
    text,
    html,
  })
}
