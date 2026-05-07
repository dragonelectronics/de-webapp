/**
 * Per-file upload endpoint — called immediately when the user picks a file.
 * Accepts multipart/form-data with:
 *   file  — the binary file
 *   type  — 'label' | 'media'
 *
 * Uploads the file to the parent Drive staging folder, stores a short-lived
 * token, and returns { token, filename } to the client.
 * The token is resolved at form-submit time to move files into a named folder.
 */
import { randomUUID } from 'crypto'
import { storeUploadToken } from '../utils/uploadTokenStore'
import { uploadFileBufferToDrive } from '../utils/googleDrive'

const ALLOWED_LABEL_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
const ALLOWED_MEDIA_TYPES = [...ALLOWED_LABEL_TYPES, 'video/mp4', 'video/webm']
const MAX_LABEL_BYTES = 10 * 1024 * 1024
const MAX_MEDIA_BYTES = 20 * 1024 * 1024

// Separate rate-limiter for uploads: up to 20 per IP per 15 min
const uploadRateStore = new Map<string, number[]>()
function isUploadRateLimited(ip: string): boolean {
  const now = Date.now()
  const cutoff = now - 15 * 60 * 1000
  const recent = (uploadRateStore.get(ip) || []).filter(t => t > cutoff)
  if (recent.length >= 20) return true
  recent.push(now)
  uploadRateStore.set(ip, recent)
  return false
}

export default defineEventHandler(async (event) => {
  const clientIp =
    (getHeader(event, 'x-forwarded-for') ?? '').split(',').at(0)?.trim() ||
    event.node.req.socket?.remoteAddress ||
    'unknown'

  if (isUploadRateLimited(clientIp)) {
    throw createError({ statusCode: 429, message: 'Too many uploads. Please wait before uploading more files.' })
  }

  const parts = await readMultipartFormData(event)
  if (!parts?.length) {
    throw createError({ statusCode: 400, message: 'No file data received.' })
  }

  const filePart = parts.find(p => p.name === 'file')
  const typePart = parts.find(p => p.name === 'type')

  if (!filePart?.data || !filePart.filename) {
    throw createError({ statusCode: 400, message: 'No file found in request.' })
  }

  const fileCategory = typePart?.data?.toString() as 'label' | 'media'
  if (fileCategory !== 'label' && fileCategory !== 'media') {
    throw createError({ statusCode: 400, message: 'Invalid file type category.' })
  }

  const contentType = filePart.type || 'application/octet-stream'
  const allowedTypes = fileCategory === 'label' ? ALLOWED_LABEL_TYPES : ALLOWED_MEDIA_TYPES
  const maxBytes = fileCategory === 'label' ? MAX_LABEL_BYTES : MAX_MEDIA_BYTES

  if (!allowedTypes.includes(contentType)) {
    const allowed = fileCategory === 'label' ? 'JPEG, PNG, PDF' : 'JPEG, PNG, PDF, MP4, WEBM'
    throw createError({ statusCode: 400, message: `"${filePart.filename}" is not a supported format. Allowed: ${allowed}.` })
  }

  if (filePart.data.length > maxBytes) {
    const limitMB = fileCategory === 'label' ? 10 : 20
    throw createError({ statusCode: 400, message: `"${filePart.filename}" exceeds the ${limitMB}MB size limit.` })
  }

  const parentFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID
  if (!parentFolderId) {
    throw createError({ statusCode: 500, message: 'Server configuration error. Please contact support.' })
  }

  // Upload directly to the Drive parent folder. Files will be moved into a
  // named submission subfolder when the form is submitted.
  const driveFileId = await uploadFileBufferToDrive(
    parentFolderId,
    filePart.filename,
    contentType,
    filePart.data
  )

  const token = randomUUID()
  storeUploadToken(token, {
    driveFileId,
    filename: filePart.filename,
    contentType,
    type: fileCategory
  })

  console.log('File pre-uploaded to Drive:', { filename: filePart.filename, fileCategory, driveFileId, token })

  return { token, filename: filePart.filename, size: filePart.data.length }
})
