/**
 * Service Request submit endpoint.
 * Expects form fields + arrays of pre-upload tokens (no base64 in body).
 * Resolves tokens → Drive file IDs → creates named folder → moves files → sends email.
 */
import nodemailer from 'nodemailer'
import { createRequestFolder, moveFileToDriveFolder } from '../utils/googleDrive'
import { resolveUploadToken, deleteUploadToken } from '../utils/uploadTokenStore'

// In-memory rate limiter — 5 submissions per IP per 15 minutes
const rateLimitStore = new Map<string, number[]>()
function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const cutoff = now - 15 * 60 * 1000
  const recent = (rateLimitStore.get(ip) || []).filter(t => t > cutoff)
  if (recent.length >= 5) return true
  recent.push(now)
  rateLimitStore.set(ip, recent)
  return false
}

interface ServiceRequestBody {
  firstName: string
  lastName: string
  email: string
  address?: string
  locationPin?: string
  phoneNumber: string
  alternativePhone?: string
  productType: string
  model: string
  serialNumber?: string
  dateOfPurchase?: string
  faultDescription?: string
  errorCode?: string
  requestType: 'appointment' | 'collection'
  labelTokens?: string[]
  mediaTokens?: string[]
}

export default defineEventHandler(async (event) => {
  if (event.node.req.method !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }

  const clientIp =
    (getHeader(event, 'x-forwarded-for') ?? '').split(',').at(0)?.trim() ||
    event.node.req.socket?.remoteAddress ||
    'unknown'

  if (isRateLimited(clientIp)) {
    throw createError({
      statusCode: 429,
      message: 'Too many requests. Please wait 15 minutes before submitting another service request.'
    })
  }

  // --- Parse body ---
  const rawBody = await new Promise<string>((resolve, reject) => {
    let data = ''
    event.node.req.on('data', (chunk: Buffer) => { data += chunk.toString() })
    event.node.req.on('end', () => resolve(data))
    event.node.req.on('error', reject)
  })

  if (!rawBody) throw createError({ statusCode: 400, message: 'Request body is empty.' })

  let body: ServiceRequestBody
  try {
    body = JSON.parse(rawBody)
  } catch {
    throw createError({ statusCode: 400, message: 'Invalid request format.' })
  }

  // --- Field validation ---
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  if (!body.firstName || !body.lastName || !body.email || !body.phoneNumber || !body.productType || !body.model || !body.requestType) {
    throw createError({ statusCode: 400, message: 'Missing required fields.' })
  }
  if (!emailRegex.test(body.email)) {
    throw createError({ statusCode: 400, message: 'Invalid email address.' })
  }
  if (body.requestType === 'collection') {
    if (!body.address?.trim()) {
      throw createError({ statusCode: 400, message: 'Address is required for in-home service.' })
    }
    const allTokens = [...(body.labelTokens || []), ...(body.mediaTokens || [])]
    if (allTokens.length === 0) {
      throw createError({ statusCode: 400, message: 'Please upload at least one attachment before submitting.' })
    }
  }

  // --- Resolve tokens → Drive file records ---
  const allTokens = [...(body.labelTokens || []), ...(body.mediaTokens || [])]
  const resolvedFiles = allTokens.map(token => ({
    token,
    record: resolveUploadToken(token)
  })).filter(({ record }) => record !== null) as Array<{ token: string; record: NonNullable<ReturnType<typeof resolveUploadToken>> }>

  if (body.requestType === 'collection' && resolvedFiles.length === 0 && allTokens.length > 0) {
    throw createError({ statusCode: 400, message: 'Your upload session has expired. Please re-upload your files.' })
  }

  // --- Google Drive: create named folder + move pre-uploaded files ---
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Indian/Mauritius' }).split('/').reverse().join('-')
  const timeStr = now.toLocaleTimeString('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit' }).replace(':', '-')
  const folderName = `${dateStr} ${timeStr} - ${body.firstName} ${body.lastName} - ${body.productType} - ${body.model}`

  let folderLink: string | undefined
  const parentFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID

  if (body.requestType === 'collection' && resolvedFiles.length > 0 && parentFolderId) {
    const { folderId, folderLink: link } = await createRequestFolder(folderName)
    folderLink = link

    await Promise.all(
      resolvedFiles.map(({ record }) =>
        moveFileToDriveFolder(record.driveFileId, folderId, parentFolderId)
      )
    )

    // Delete tokens — they've been consumed
    resolvedFiles.forEach(({ token }) => deleteUploadToken(token))

    console.log('Files organised into Drive folder:', { folderName, folderLink, files: resolvedFiles.map(f => f.record.filename) })
  }

  // --- Email notification ---
  const smtpHost = process.env.SMTP_HOST
  const smtpPort = parseInt(process.env.SMTP_PORT || '587')
  const smtpSecure = process.env.SMTP_SECURE === 'true'
  const smtpRequireTLS = process.env.SMTP_REQUIRE_TLS === 'true'
  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS
  const smtpFrom = process.env.SMTP_FROM || smtpUser
  const serviceEmail = (process.env.SERVICE_EMAIL || 'service@dragonelectronics.net')
    .split(',').map(e => e.trim()).filter(Boolean)
  const siteName = process.env.SITE_NAME || 'Dragon Electronics'

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn('SMTP not configured — email skipped. Files are in Drive:', folderLink)
    return { success: true }
  }

  const requestTypeLabel = body.requestType === 'appointment' ? 'Carry-In Service' : 'In-home Service'
  const emailSubject = `[${body.requestType === 'appointment' ? 'Appointment' : 'Collection'}] Service Request: ${body.productType} - ${body.model}`
  const submittedAt = now.toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })

  const labelFileNames = resolvedFiles.filter(f => f.record.type === 'label').map(f => f.record.filename)
  const mediaFileNames = resolvedFiles.filter(f => f.record.type === 'media').map(f => f.record.filename)
  const attachmentSummary = [
    labelFileNames.length > 0 ? `${labelFileNames.length} label picture(s): ${labelFileNames.join(', ')}` : '',
    mediaFileNames.length > 0 ? `${mediaFileNames.length} photo/video(s): ${mediaFileNames.join(', ')}` : ''
  ].filter(Boolean).join('<br>')

  const emailHtml = `
    <h2 style="color:#CC0044;">New Service Request — ${requestTypeLabel}</h2>

    <h3>Customer Information</h3>
    <table style="border-collapse:collapse;width:100%;max-width:600px;margin-bottom:20px;">
      <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;width:180px;">Service Type</td><td style="padding:8px;border:1px solid #ddd;"><strong>${requestTypeLabel}</strong></td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Name</td><td style="padding:8px;border:1px solid #ddd;">${body.firstName} ${body.lastName}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Email</td><td style="padding:8px;border:1px solid #ddd;"><a href="mailto:${body.email}">${body.email}</a></td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Phone</td><td style="padding:8px;border:1px solid #ddd;"><a href="tel:${body.phoneNumber}">${body.phoneNumber}</a></td></tr>
      ${body.alternativePhone ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Alt. Phone</td><td style="padding:8px;border:1px solid #ddd;">${body.alternativePhone}</td></tr>` : ''}
      ${body.address ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Address</td><td style="padding:8px;border:1px solid #ddd;">${body.address.replace(/\n/g, '<br>')}</td></tr>` : ''}
      ${body.locationPin ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Location Pin</td><td style="padding:8px;border:1px solid #ddd;"><a href="${body.locationPin}" target="_blank">View on map</a></td></tr>` : ''}
    </table>

    <h3>Product Information</h3>
    <table style="border-collapse:collapse;width:100%;max-width:600px;margin-bottom:20px;">
      <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;width:180px;">Product Type</td><td style="padding:8px;border:1px solid #ddd;">${body.productType}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Model</td><td style="padding:8px;border:1px solid #ddd;">${body.model}</td></tr>
      ${body.serialNumber ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Serial / Invoice No.</td><td style="padding:8px;border:1px solid #ddd;">${body.serialNumber}</td></tr>` : ''}
      ${body.dateOfPurchase ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Date of Purchase</td><td style="padding:8px;border:1px solid #ddd;">${body.dateOfPurchase}</td></tr>` : ''}
    </table>

    <h3>Issue Description</h3>
    <div style="padding:12px;border:1px solid #ddd;background:#f9f9f9;margin-bottom:12px;white-space:pre-wrap;">${body.faultDescription || '—'}</div>
    ${body.errorCode ? `<p style="margin-bottom:20px;"><strong>Error Code:</strong> ${body.errorCode}</p>` : ''}

    ${body.requestType === 'collection' ? `
    <h3>Attachments</h3>
    <p style="margin-bottom:12px;color:#555;">${attachmentSummary || 'No attachments'}</p>
    ${folderLink ? `<a href="${folderLink}" target="_blank"
      style="display:inline-block;padding:12px 24px;background:#CC0044;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;font-size:14px;">
      View Attachments in Google Drive
    </a>` : ''}
    ` : ''}

    <p style="margin-top:30px;color:#999;font-size:11px;border-top:1px solid #eee;padding-top:10px;">
      Submitted via ${siteName} on ${submittedAt}
    </p>
  `

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    requireTLS: smtpRequireTLS,
    auth: { user: smtpUser, pass: smtpPass }
  })

  // Internal notification
  try {
    const info = await transporter.sendMail({
      from: smtpFrom,
      to: serviceEmail,
      subject: emailSubject,
      html: emailHtml,
      replyTo: body.email
    })
    console.log('Internal email sent:', { messageId: info.messageId, accepted: info.accepted, rejected: info.rejected })
  } catch (mailError: any) {
    console.error('Internal email failed (files are in Drive):', mailError?.message, '| Drive:', folderLink)
  }

  // Customer confirmation
  const isCarryIn = body.requestType === 'appointment'
  const noReplyFrom = process.env.SMTP_NOREPLY || `"Dragon Electronics" <noreply@dragonelectronics.mu>`
  const confirmationHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">
        <tr><td style="background:#CC0044;padding:20px 32px;">
          <p style="margin:0;color:#ffffff;font-size:16px;font-weight:bold;letter-spacing:0.5px;">Dragon Electronics Service Centre</p>
        </td></tr>
        <tr><td style="padding:32px;color:#333333;font-size:15px;line-height:1.7;">
          <p style="margin:0 0 16px;">Hello ${body.firstName} ${body.lastName},</p>
          <p style="margin:0 0 16px;">Thank you for contacting Dragon Electronics Service Centre. One of our representatives will get in touch with you at the earliest convenience to schedule the appointment date.</p>
          ${isCarryIn ? `<p style="margin:0 0 16px;">Here is our Service Centre Location:<br>
          <a href="https://maps.app.goo.gl/6259scT7eDf82bcQ9" style="color:#CC0044;">https://maps.app.goo.gl/6259scT7eDf82bcQ9</a></p>` : ''}
          <p style="margin:24px 0 0;">Thank you and Best Regards,<br>
          <strong>Dragon Electronics Service Team</strong><br>
          <a href="tel:+23059611888" style="color:#CC0044;text-decoration:none;">+230 5961-1888</a></p>
        </td></tr>
        <tr><td style="background:#f9f9f9;padding:16px 32px;border-top:1px solid #eeeeee;">
          <p style="margin:0;font-size:12px;color:#999999;font-style:italic;">Dragon Electronics | OUR PROMISE THE SERVICE</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`

  try {
    await transporter.sendMail({
      from: noReplyFrom,
      sender: smtpUser,
      envelope: { from: smtpUser!, to: body.email },
      to: body.email,
      subject: isCarryIn ? 'Your Service Appointment at our Service Centre' : 'Your In-Home Service Request',
      html: confirmationHtml
    })
    console.log('Confirmation email sent to:', body.email)
  } catch (mailError: any) {
    console.error('Confirmation email failed:', mailError?.message)
  }

  console.log('Service request processed:', {
    customer: `${body.firstName} ${body.lastName}`,
    productType: body.productType,
    model: body.model,
    ...(folderLink && { driveFolder: folderLink }),
    timestamp: now.toISOString()
  })

  return { success: true }
})
