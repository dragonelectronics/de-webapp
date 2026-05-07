/**
 * Careers Form API Endpoint
 * CV files are uploaded to the Careers Google Drive account.
 * Internal notification email is sent to the careers Gmail (dragonelectronics.hr@gmail.com).
 * The Apps Script in that Gmail inbox forwards to internal HR staff.
 * Confirmation email is sent directly to the applicant.
 */
import nodemailer from 'nodemailer'
import { createCareersFolder, renameCareersDriveItem, uploadFileToCareersDrive } from '../utils/googleDrive'
import { finalizeCareersUploadSession, getCareersUploadSession } from '../utils/careersUploadSession'
import { validateCareerAttachmentFile } from '../utils/careersAttachmentRules'
import { isRateLimited } from '../utils/inMemoryRateLimiter'
import { extractClientIp, isLikelySharedProxyIp } from '../utils/requestIdentity'

const RATE_LIMIT_ENABLED = process.env.CAREERS_RATE_LIMIT_ENABLED !== 'false'
const RATE_LIMIT_MAX = parseInt(process.env.CAREERS_RATE_LIMIT_MAX || '20', 10)
const RATE_LIMIT_WINDOW_MS = parseInt(process.env.CAREERS_RATE_LIMIT_WINDOW_MS || `${15 * 60 * 1000}`, 10)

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
  message?: string
  uploadSessionId?: string
  attachments?: Attachment[]
}

function resolveCareersIdentityKey(event: any, body: CareerFormData): string {
  const candidateIp = extractClientIp(event)
  if (!isLikelySharedProxyIp(candidateIp)) return `ip:${candidateIp}`

  const email = body.email?.trim().toLowerCase() || 'unknown-email'
  const phone = body.phone?.replace(/\s+/g, '') || 'unknown-phone'
  const userAgent = (getHeader(event, 'user-agent') ?? '').trim() || 'unknown-agent'
  return `fallback:${email}:${phone}:${userAgent}`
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

    let body: CareerFormData
    try {
      body = JSON.parse(rawBody)
    } catch {
      throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
    }

    // --- Validation ---
    if (!body.fullName || !body.email || !body.phone || !body.position) {
      throw createError({ statusCode: 400, message: 'Missing required fields. Please fill in all required information.' })
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(body.email)) {
      throw createError({ statusCode: 400, message: 'Invalid email address format.' })
    }

    if (RATE_LIMIT_ENABLED) {
      const rateLimitKey = resolveCareersIdentityKey(event, body)
      if (isRateLimited('careers-submit', rateLimitKey, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) {
        throw createError({
          statusCode: 429,
          message: 'Too many requests. Please wait a few minutes before submitting another application.'
        })
      }
    }

    let resolvedAttachments: Array<{
      filename: string
      contentType: string
      size: number
      content?: string
    }> = []
    let reusedSessionFolder: { folderId: string; folderLink: string } | null = null

    if (body.uploadSessionId) {
      const uploadSession = getCareersUploadSession(body.uploadSessionId)
      if (!uploadSession) {
        throw createError({ statusCode: 410, message: 'Your upload session expired. Please re-add your files.' })
      }
      if (uploadSession.files.length === 0) {
        throw createError({ statusCode: 400, message: 'Please upload at least one document (CV).' })
      }
      reusedSessionFolder = { folderId: uploadSession.folderId, folderLink: uploadSession.folderLink }
      resolvedAttachments = uploadSession.files.map(file => ({
        filename: file.filename,
        contentType: file.contentType,
        size: file.size
      }))
    } else if (body.attachments?.length) {
      resolvedAttachments = body.attachments.map(attachment => ({
        filename: attachment.filename,
        contentType: attachment.contentType,
        size: (attachment.content.length * 3) / 4,
        content: attachment.content
      }))
    } else {
      throw createError({ statusCode: 400, message: 'Please upload at least one document (CV).' })
    }

    for (const attachment of resolvedAttachments) {
      const fileError = validateCareerAttachmentFile({
        filename: attachment.filename,
        size: attachment.size,
        contentType: attachment.contentType
      })
      if (fileError) throw createError({ statusCode: 400, message: fileError })
    }

    // --- Google Drive upload (Careers account) ---
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Indian/Mauritius' }).split('/').reverse().join('-')
    const timeStr = now.toLocaleTimeString('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit' }).replace(':', '-')
    const folderName = `${dateStr} ${timeStr} - ${body.fullName} - ${body.position}`

    let folderLink: string | undefined

    try {
      if (reusedSessionFolder) {
        await renameCareersDriveItem(reusedSessionFolder.folderId, folderName)
        folderLink = reusedSessionFolder.folderLink
        if (body.uploadSessionId) {
          finalizeCareersUploadSession(body.uploadSessionId)
        }
        console.log('Using pre-uploaded career files:', { folderName, folderLink, files: resolvedAttachments.map(a => a.filename) })
      } else {
        const { folderId, folderLink: link } = await createCareersFolder(folderName)
        folderLink = link
        await Promise.all(
          resolvedAttachments.map(a => uploadFileToCareersDrive(folderId, a.filename, a.contentType, a.content || ''))
        )
        console.log('Career files uploaded to Drive:', { folderName, folderLink, files: resolvedAttachments.map(a => a.filename) })
      }
    } catch (driveError: any) {
      console.error('Careers Drive upload failed:', driveError?.message)
    }

    // --- SMTP config ---
    const smtpHost = process.env.SMTP_HOST
    const smtpPort = parseInt(process.env.SMTP_PORT || '587')
    const smtpSecure = process.env.SMTP_SECURE === 'true'
    const smtpRequireTLS = process.env.SMTP_REQUIRE_TLS === 'true'
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const smtpFrom = process.env.SMTP_FROM || smtpUser
    const careersEmail = (process.env.CAREERS_EMAIL || 'dragonelectronics.hr@gmail.com')
      .split(',')
      .map(e => e.trim())
      .filter(Boolean)
    const noReplyFrom = process.env.SMTP_NOREPLY || `"Dragon Electronics" <noreply@dragonelectronics.mu>`
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'
    const submittedAt = now.toLocaleString('en-GB', { timeZone: 'Indian/Mauritius' })

    if (!smtpHost || !smtpUser || !smtpPass) {
      console.warn('SMTP not configured — emails skipped. Drive folder:', folderLink)
      return { success: true, message: 'Application received. We will review and contact you soon.' }
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      requireTLS: smtpRequireTLS,
      auth: { user: smtpUser, pass: smtpPass }
    })

    const emailSubject = `Careers - Job Application: ${body.position} – ${body.fullName}`

    const messageRow = body.message?.trim()
      ? `<tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;width:180px;vertical-align:top;">Message</td><td style="padding:8px;border:1px solid #ddd;white-space:pre-wrap;">${body.message.trim()}</td></tr>`
      : ''

    const emailHtml = `
      <h2 style="color:#CC0044;">New Job Application</h2>
      <table style="border-collapse:collapse;width:100%;max-width:600px;margin-bottom:20px;">
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;width:180px;">Position</td><td style="padding:8px;border:1px solid #ddd;">${body.position}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Full Name</td><td style="padding:8px;border:1px solid #ddd;">${body.fullName}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Email</td><td style="padding:8px;border:1px solid #ddd;"><a href="mailto:${body.email}">${body.email}</a></td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Phone</td><td style="padding:8px;border:1px solid #ddd;"><a href="tel:${body.phone}">${body.phone}</a></td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f5f5f5;font-weight:bold;">Files</td><td style="padding:8px;border:1px solid #ddd;">${resolvedAttachments.map(a => a.filename).join(', ')}</td></tr>
        ${messageRow}
      </table>
      ${folderLink
        ? `<a href="${folderLink}" target="_blank" style="display:inline-block;padding:12px 24px;background:#CC0044;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;font-size:14px;">View CV &amp; Documents in Google Drive</a>`
        : '<p style="color:#cc0000;">⚠ Drive upload failed — please check server logs.</p>'
      }
      <p style="margin-top:30px;color:#999;font-size:11px;border-top:1px solid #eee;padding-top:10px;">
        Submitted via ${siteName} careers page on ${submittedAt}
      </p>
    `

    const emailText = [
      'New Job Application',
      '',
      `Position:  ${body.position}`,
      `Full Name: ${body.fullName}`,
      `Email:     ${body.email}`,
      `Phone:     ${body.phone}`,
      `Files:     ${resolvedAttachments.map(a => a.filename).join(', ')}`,
      body.message?.trim() ? `\nMessage:\n${body.message.trim()}` : '',
      '',
      folderLink ? `View CV & Documents: ${folderLink}` : 'Drive upload failed — check server logs.',
      '',
      '---',
      `Submitted via ${siteName} careers page on ${submittedAt}`
    ].filter(Boolean).join('\n')

    // --- Internal notification ---
    try {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: careersEmail,
        subject: emailSubject,
        text: emailText,
        html: emailHtml,
        replyTo: body.email
      })
      console.log('Career notification sent:', { messageId: info.messageId, to: careersEmail, accepted: info.accepted, rejected: info.rejected })
    } catch (mailError: any) {
      console.error('Career notification email failed:', mailError?.message)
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
        sender: smtpUser,
        envelope: {
          from: smtpUser,
          to: body.email
        },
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
      driveFolder: folderLink,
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
