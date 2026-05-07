import { uploadFileToDrive } from '../../utils/googleDrive'
import {
  addFileToUploadSession,
  getUploadSession
} from '../../utils/serviceRequestUploadSession'
import {
  validateServiceAttachmentFile,
  validateServiceAttachmentTotals
} from '../../utils/serviceRequestAttachmentRules'

export default defineEventHandler(async (event) => {
  const requestId = `sr-upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const startedAt = Date.now()
  console.log(`[${requestId}] start`)

  const rawBody = await new Promise<string>((resolve, reject) => {
    let data = ''
    event.node.req.on('data', (chunk: Buffer) => { data += chunk.toString() })
    event.node.req.on('end', () => resolve(data))
    event.node.req.on('error', reject)
  })
  console.log(`[${requestId}] raw-body-received`, { bytes: rawBody.length })

  if (!rawBody) {
    throw createError({ statusCode: 400, message: 'Request body is empty. Please try again.' })
  }

  let body: {
    uploadSessionId?: string
    type?: 'label' | 'media'
    filename?: string
    contentType?: string
    content?: string
  }
  try {
    body = JSON.parse(rawBody)
  } catch {
    console.warn(`[${requestId}] invalid-json`)
    throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
  }

  const sessionId = body?.uploadSessionId?.trim() || ''
  const type = body?.type || ''
  const filename = body?.filename?.trim() || ''
  const contentType = body?.contentType?.trim() || ''
  const base64Content = body?.content?.trim() || ''

  if (!sessionId || (type !== 'label' && type !== 'media') || !filename || !contentType || !base64Content) {
    console.warn(`[${requestId}] invalid-payload`, { sessionId: !!sessionId, type, filename, contentType, hasContent: !!base64Content })
    throw createError({ statusCode: 400, message: 'Invalid upload payload.' })
  }

  const session = getUploadSession(sessionId)
  if (!session) {
    console.warn(`[${requestId}] session-expired`, { sessionId })
    throw createError({ statusCode: 410, message: 'Upload session expired. Please re-add your files.' })
  }

  const fileError = validateServiceAttachmentFile({
    filename,
    size: (base64Content.length * 3) / 4,
    contentType,
    type
  })
  if (fileError) {
    console.warn(`[${requestId}] file-validation-failed`, { filename, contentType, type, fileError })
    throw createError({ statusCode: 400, message: fileError })
  }

  const totalsError = validateServiceAttachmentTotals([
    ...session.files.map(f => ({ type: f.type, size: f.size })),
    { type, size: (base64Content.length * 3) / 4 }
  ])
  if (totalsError) {
    console.warn(`[${requestId}] totals-validation-failed`, { sessionId, totalsError })
    throw createError({ statusCode: 400, message: totalsError })
  }

  console.log(`[${requestId}] before-drive-upload`, {
    folderId: session.folderId,
    filename,
    contentType,
    type
  })
  const fileId = await uploadFileToDrive(session.folderId, filename, contentType, base64Content)
  console.log(`[${requestId}] after-drive-upload`, { fileId, elapsedMs: Date.now() - startedAt })
  if (!fileId) {
    throw createError({ statusCode: 500, message: 'File upload failed. Please try again.' })
  }

  addFileToUploadSession(sessionId, {
    fileId,
    filename,
    contentType,
    type,
    size: (base64Content.length * 3) / 4
  })
  console.log(`[${requestId}] session-updated`, { sessionId, fileId, elapsedMs: Date.now() - startedAt })

  return {
    success: true,
    file: {
      fileId,
      filename,
      contentType,
      type,
      size: (base64Content.length * 3) / 4
    }
  }
})
