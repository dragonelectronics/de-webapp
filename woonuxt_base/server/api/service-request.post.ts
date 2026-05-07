/**
 * Service Request API Endpoint
 * Files are uploaded to Google Drive; email contains only form data + a folder link.
 */
import nodemailer from 'nodemailer'
import { createRequestFolder, renameDriveItem, uploadFileToDrive } from '../utils/googleDrive'
import { finalizeUploadSession, getUploadSession } from '../utils/serviceRequestUploadSession'
import { isRateLimited } from '../utils/inMemoryRateLimiter'
import { extractClientIp, isLikelySharedProxyIp } from '../utils/requestIdentity'
import {
  validateServiceAttachmentTotals
} from '../utils/serviceRequestAttachmentRules'

const RATE_LIMIT_ENABLED = process.env.SERVICE_REQUEST_RATE_LIMIT_ENABLED !== 'false'
const RATE_LIMIT_MAX = parseInt(process.env.SERVICE_REQUEST_RATE_LIMIT_MAX || '20', 10)
const RATE_LIMIT_WINDOW_MS = parseInt(process.env.SERVICE_REQUEST_RATE_LIMIT_WINDOW_MS || `${15 * 60 * 1000}`, 10)

function resolveClientIdentityKey(event: any, body: ServiceRequestData): string {
  const candidateIp = extractClientIp(event)

  if (!isLikelySharedProxyIp(candidateIp)) return `ip:${candidateIp}`

  const email = body.email?.trim().toLowerCase() || 'unknown-email'
  const phone = body.phoneNumber?.replace(/\s+/g, '') || 'unknown-phone'
  const userAgent = (getHeader(event, 'user-agent') ?? '').trim() || 'unknown-agent'
  return `fallback:${email}:${phone}:${userAgent}`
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
  uploadSessionId?: string
  attachments?: Attachment[]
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

    let body: ServiceRequestData
    try {
      body = JSON.parse(rawBody)
    } catch {
      throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
    }

    // --- Validation ---
    if (!body.firstName || !body.lastName || !body.email || !body.phoneNumber || !body.productType || !body.model || !body.requestType) {
      throw createError({ statusCode: 400, message: 'Missing required fields. Please fill in all required information.' })
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(body.email)) {
      throw createError({ statusCode: 400, message: 'Invalid email address format.' })
    }

    // Rate limiting — configurable for production tuning behind proxies
    if (RATE_LIMIT_ENABLED) {
      const rateLimitKey = resolveClientIdentityKey(event, body)
      if (isRateLimited('service-request-submit', rateLimitKey, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) {
        throw createError({
          statusCode: 429,
          message: 'Too many requests. Please wait a few minutes before submitting another service request.'
        })
      }
    }

    let resolvedAttachments: Array<{
      filename: string
      contentType: string
      type: 'label' | 'media'
      size: number
      content?: string
    }> = []
    let reusedSessionFolder: { folderId: string; folderLink: string } | null = null

    if (body.requestType === 'collection') {
      if (body.uploadSessionId) {
        const uploadSession = getUploadSession(body.uploadSessionId)
        if (!uploadSession) {
          throw createError({ statusCode: 410, message: 'Your upload session expired. Please re-add your attachments.' })
        }
        if (uploadSession.files.length === 0) {
          throw createError({ statusCode: 400, message: 'Please upload at least one attachment (label picture or photo/video).' })
        }
        reusedSessionFolder = { folderId: uploadSession.folderId, folderLink: uploadSession.folderLink }
        resolvedAttachments = uploadSession.files.map(file => ({
          filename: file.filename,
          contentType: file.contentType,
          type: file.type,
          size: file.size
        }))
      } else if (body.attachments?.length) {
        resolvedAttachments = body.attachments.map(attachment => ({
          filename: attachment.filename,
          contentType: attachment.contentType,
          type: attachment.type,
          size: (attachment.content.length * 3) / 4,
          content: attachment.content
        }))
      } else {
        throw createError({ statusCode: 400, message: 'Please upload at least one attachment (label picture or photo/video).' })
      }

      const totalsError = validateServiceAttachmentTotals(
        resolvedAttachments.map(file => ({ type: file.type, size: file.size }))
      )
      if (totalsError) {
        throw createError({ statusCode: 400, message: totalsError })
      }
    }

    // --- Google Drive upload (collection only) ---
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Indian/Mauritius' }).split('/').reverse().join('-')
    const timeStr = now.toLocaleTimeString('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit' }).replace(':', '-')
    const folderName = `${dateStr} ${timeStr} - ${body.firstName} ${body.lastName} - ${body.productType} - ${body.model}`

    let folderLink: string | undefined

    if (body.requestType === 'collection' && resolvedAttachments.length > 0) {
      if (reusedSessionFolder) {
        await renameDriveItem(reusedSessionFolder.folderId, folderName)
        folderLink = reusedSessionFolder.folderLink
        if (body.uploadSessionId) {
          finalizeUploadSession(body.uploadSessionId)
        }
        console.log('Using pre-uploaded Drive files:', {
          folderName,
          folderLink,
          files: resolvedAttachments.map(a => a.filename)
        })
      } else {
        const { folderId, folderLink: link } = await createRequestFolder(folderName)
        folderLink = link
        await Promise.all(
          resolvedAttachments.map(a => uploadFileToDrive(folderId, a.filename, a.contentType, a.content || ''))
        )
        console.log('Files uploaded to Drive:', { folderName, folderLink, files: resolvedAttachments.map(a => a.filename) })
      }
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

    const labelFiles = resolvedAttachments.filter(a => a.type === 'label')
    const mediaFiles = resolvedAttachments.filter(a => a.type === 'media')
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
