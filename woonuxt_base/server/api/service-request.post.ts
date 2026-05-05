/**
 * Service Request API Endpoint
 * Files are uploaded to Google Drive; email contains only form data + a folder link.
 */
import { Readable } from 'stream'
import nodemailer from 'nodemailer'
import { createRequestFolder, uploadFileToDrive } from '../utils/googleDrive'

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

async function parseFormDataFromRequest(event: any): Promise<FormData> {
  const req = event.node.req
  const headers = new Headers()
  for (const [key, val] of Object.entries(req.headers as Record<string, string | string[]>)) {
    if (val) headers.set(key, Array.isArray(val) ? val.join(', ') : val)
  }
  const webReq = new Request(`http://localhost${req.url || '/'}`, {
    method: 'POST',
    headers,
    body: Readable.toWeb(req) as ReadableStream,
    // @ts-expect-error duplex required for streaming body in Node.js
    duplex: 'half'
  })
  return webReq.formData()
}

export default defineEventHandler(async (event) => {
  if (event.node.req.method !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }

  // Rate limiting — 5 submissions per IP per 15 minutes
  const clientIp = (getHeader(event, 'x-forwarded-for') ?? '').split(',').at(0)?.trim()
    || event.node.req.socket?.remoteAddress?.toString()
    || 'unknown'

  if (isRateLimited(clientIp)) {
    throw createError({
      statusCode: 429,
      message: 'Too many requests. Please wait 15 minutes before submitting another service request.'
    })
  }

  try {
    const formData = await parseFormDataFromRequest(event)

    const firstName = (formData.get('firstName') as string || '').trim()
    const lastName = (formData.get('lastName') as string || '').trim()
    const email = (formData.get('email') as string || '').trim()
    const phoneNumber = (formData.get('phoneNumber') as string || '').trim()
    const alternativePhone = (formData.get('alternativePhone') as string || '').trim()
    const address = (formData.get('address') as string || '').trim()
    const locationPin = (formData.get('locationPin') as string || '').trim()
    const productType = (formData.get('productType') as string || '').trim()
    const model = (formData.get('model') as string || '').trim()
    const serialNumber = (formData.get('serialNumber') as string || '').trim()
    const dateOfPurchase = (formData.get('dateOfPurchase') as string || '').trim()
    const faultDescription = (formData.get('faultDescription') as string || '').trim()
    const errorCode = (formData.get('errorCode') as string || '').trim()
    const requestType = (formData.get('requestType') as string || '').trim() as 'appointment' | 'collection'

    // --- Validation ---
    if (!firstName || !lastName || !email || !phoneNumber || !productType || !model || !requestType) {
      throw createError({ statusCode: 400, message: 'Missing required fields. Please fill in all required information.' })
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(email)) {
      throw createError({ statusCode: 400, message: 'Invalid email address format.' })
    }

    const MAX_LABEL_FILE_SIZE = 10 * 1024 * 1024
    const MAX_MEDIA_FILE_SIZE = 20 * 1024 * 1024
    const MAX_LABEL_FILES = 3
    const MAX_MEDIA_FILES = 5
    const MAX_TOTAL_ATTACHMENT_SIZE = 30 * 1024 * 1024

    const labelFileEntries = formData.getAll('labelFiles') as File[]
    const mediaFileEntries = formData.getAll('mediaFiles') as File[]
    const allFiles = [...labelFileEntries, ...mediaFileEntries]

    if (requestType === 'collection') {
      if (allFiles.length === 0) {
        throw createError({ statusCode: 400, message: 'Please upload at least one attachment (label picture or photo/video).' })
      }
      if (labelFileEntries.length > MAX_LABEL_FILES) {
        throw createError({ statusCode: 400, message: `Too many label files. Maximum ${MAX_LABEL_FILES} allowed.` })
      }
      if (mediaFileEntries.length > MAX_MEDIA_FILES) {
        throw createError({ statusCode: 400, message: `Too many media files. Maximum ${MAX_MEDIA_FILES} allowed.` })
      }
      for (const file of labelFileEntries) {
        if (file.size > MAX_LABEL_FILE_SIZE)
          throw createError({ statusCode: 400, message: `File "${file.name}" exceeds the 10MB limit.` })
      }
      for (const file of mediaFileEntries) {
        if (file.size > MAX_MEDIA_FILE_SIZE)
          throw createError({ statusCode: 400, message: `File "${file.name}" exceeds the 20MB limit.` })
      }
      const totalSize = allFiles.reduce((sum, f) => sum + f.size, 0)
      if (totalSize > MAX_TOTAL_ATTACHMENT_SIZE) {
        throw createError({ statusCode: 400, message: 'Total attachment size exceeds the 30MB limit. Please reduce the number or size of your files.' })
      }
    }

    // Convert files to base64 for Google Drive upload
    const attachments: Attachment[] = []
    for (const file of labelFileEntries) {
      const base64 = Buffer.from(await file.arrayBuffer()).toString('base64')
      attachments.push({ filename: file.name, content: base64, contentType: file.type, type: 'label' })
    }
    for (const file of mediaFileEntries) {
      const base64 = Buffer.from(await file.arrayBuffer()).toString('base64')
      attachments.push({ filename: file.name, content: base64, contentType: file.type, type: 'media' })
    }

    const body = {
      firstName, lastName, email, phoneNumber, alternativePhone,
      address, locationPin, productType, model, serialNumber,
      dateOfPurchase, faultDescription, errorCode, requestType, attachments
    }

    // --- Google Drive upload (collection only) ---
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Indian/Mauritius' }).split('/').reverse().join('-')
    const timeStr = now.toLocaleTimeString('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit' }).replace(':', '-')
    const folderName = `${dateStr} ${timeStr} - ${body.firstName} ${body.lastName} - ${body.productType} - ${body.model}`

    let folderLink: string | undefined

    if (body.requestType === 'collection' && body.attachments?.length > 0) {
      const { folderId, folderLink: link } = await createRequestFolder(folderName)
      folderLink = link
      await Promise.all(
        body.attachments.map(a => uploadFileToDrive(folderId, a.filename, a.contentType, a.content))
      )
      console.log('Files uploaded to Drive:', { folderName, folderLink, files: body.attachments.map(a => a.filename) })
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
      .split(',')
      .map(e => e.trim())
      .filter(Boolean)
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'

    if (!smtpHost || !smtpUser || !smtpPass) {
      // Drive upload succeeded — data is safe. Log and return success; team can check Drive directly.
      console.warn('SMTP not configured — email skipped. Files are in Drive:', folderLink)
      return { success: true, message: 'Service request received. Our team will contact you within 24-48 hours.' }
    }

    const requestTypeLabel = body.requestType === 'appointment' ? 'Carry-In Service' : 'In-home Service'
    const emailSubject = `[${body.requestType === 'appointment' ? 'Appointment' : 'Collection'}] Service Request: ${body.productType} - ${body.model}`
    const submittedAt = now.toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })

    const labelFiles = body.attachments.filter(a => a.type === 'label')
    const mediaFiles = body.attachments.filter(a => a.type === 'media')
    const attachmentSummary = [
      labelFiles.length > 0 ? `${labelFiles.length} label picture(s): ${labelFiles.map(f => f.filename).join(', ')}` : '',
      mediaFiles.length > 0 ? `${mediaFiles.length} photo/video(s): ${mediaFiles.map(f => f.filename).join(', ')}` : ''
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

    const emailText = `
New Service Request — ${requestTypeLabel}

CUSTOMER INFORMATION
Name: ${body.firstName} ${body.lastName}
Email: ${body.email}
Phone: ${body.phoneNumber}${body.alternativePhone ? `\nAlt. Phone: ${body.alternativePhone}` : ''}${body.address ? `\nAddress: ${body.address}` : ''}${body.locationPin ? `\nLocation Pin: ${body.locationPin}` : ''}

PRODUCT INFORMATION
Product Type: ${body.productType}
Model: ${body.model}${body.serialNumber ? `\nSerial / Invoice No.: ${body.serialNumber}` : ''}${body.dateOfPurchase ? `\nDate of Purchase: ${body.dateOfPurchase}` : ''}

ISSUE DESCRIPTION
${body.faultDescription || '—'}${body.errorCode ? `\nError Code: ${body.errorCode}` : ''}

${body.requestType === 'collection' ? `ATTACHMENTS\n${attachmentSummary.replace(/<br>/g, '\n')}${folderLink ? `\n\nView files: ${folderLink}` : ''}` : ''}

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

    // --- Internal notification email ---
    try {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: serviceEmail,
        subject: emailSubject,
        text: emailText,
        html: emailHtml,
        replyTo: body.email
      })
      console.log('Internal email sent:', { messageId: info.messageId, to: serviceEmail, accepted: info.accepted, rejected: info.rejected })
    } catch (mailError: any) {
      console.error('Internal email failed (files are in Drive):', mailError?.message, '| Drive folder:', folderLink)
    }

    // --- Customer confirmation email ---
    const isCarryIn = body.requestType === 'appointment'
    const noReplyFrom = process.env.SMTP_NOREPLY || `"Dragon Electronics" <noreply@dragonelectronics.mu>`
    const confirmationSubject = isCarryIn
      ? 'Your Service Appointment at our Service Centre'
      : 'Your In-Home Service Request'

    const confirmationHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">
        <tr>
          <td style="background:#CC0044;padding:20px 32px;">
            <p style="margin:0;color:#ffffff;font-size:16px;font-weight:bold;letter-spacing:0.5px;">Dragon Electronics Service Centre</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;color:#333333;font-size:15px;line-height:1.7;">
            <p style="margin:0 0 16px;">Hello ${body.firstName} ${body.lastName},</p>
            <p style="margin:0 0 16px;">Thank you for contacting Dragon Electronics Service Centre. One of our representatives will get in touch with you at the earliest convenience to schedule the appointment date.</p>
            ${isCarryIn ? `<p style="margin:0 0 16px;">Here is our Service Centre Location:<br>
            <a href="https://maps.app.goo.gl/6259scT7eDf82bcQ9" style="color:#CC0044;">https://maps.app.goo.gl/6259scT7eDf82bcQ9</a></p>` : ''}
            <p style="margin:24px 0 0;">Thank you and Best Regards,<br>
            <strong>Dragon Electronics Service Team</strong><br>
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

    const confirmationText = `Hello ${body.firstName} ${body.lastName},\n\nThank you for contacting Dragon Electronics Service Centre. One of our representatives will get in touch with you at the earliest convenience to schedule the appointment date.\n\n${isCarryIn ? 'Here is our Service Centre Location:\nhttps://maps.app.goo.gl/6259scT7eDf82bcQ9\n\n' : ''}Thank you and Best Regards,\nDragon Electronics Service Team\n+230 5961-1888\nDragon Electronics | OUR PROMISE THE SERVICE`

    try {
      await transporter.sendMail({
        from: noReplyFrom,
        sender: smtpUser,
        envelope: {
          from: smtpUser,
          to: body.email
        },
        to: body.email,
        subject: confirmationSubject,
        text: confirmationText,
        html: confirmationHtml
      })
      console.log('Confirmation email sent to customer:', body.email)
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

    return {
      success: true,
      message: 'Thank you! Your service request has been submitted successfully. Our service team will contact you within 24-48 hours to confirm your appointment.'
    }

  } catch (error: any) {
    if (error.statusCode) throw error

    console.error('Service request error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to submit service request. Please try again later.'
    })
  }
})
