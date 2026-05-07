import { uploadFileToDrive } from '../../utils/googleDrive'
import {
  addFileToUploadSession,
  getUploadSession
} from '../../utils/serviceRequestUploadSession'
import { isRateLimited } from '../../utils/inMemoryRateLimiter'
import {
  validateServiceAttachmentFile,
  validateServiceAttachmentTotals
} from '../../utils/serviceRequestAttachmentRules'

const FILE_RATE_LIMIT_MAX = 50
const FILE_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  const rawBody = await new Promise<string>((resolve, reject) => {
    let data = ''
    event.node.req.on('data', (chunk: Buffer) => { data += chunk.toString() })
    event.node.req.on('end', () => resolve(data))
    event.node.req.on('error', reject)
  })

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
    throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
  }

  const sessionId = body?.uploadSessionId?.trim() || ''
  const type = body?.type || ''
  const filename = body?.filename?.trim() || ''
  const contentType = body?.contentType?.trim() || ''
  const base64Content = body?.content?.trim() || ''

  if (!sessionId || (type !== 'label' && type !== 'media') || !filename || !contentType || !base64Content) {
    throw createError({ statusCode: 400, message: 'Invalid upload payload.' })
  }

  const session = getUploadSession(sessionId)
  if (!session) {
    throw createError({ statusCode: 410, message: 'Upload session expired. Please re-add your files.' })
  }

  if (isRateLimited('service-request-upload-file', sessionId, FILE_RATE_LIMIT_MAX, FILE_RATE_LIMIT_WINDOW_MS)) {
    throw createError({ statusCode: 429, message: 'Too many upload attempts. Please wait a few minutes and try again.' })
  }

  const fileError = validateServiceAttachmentFile({
    filename,
    size: (base64Content.length * 3) / 4,
    contentType,
    type
  })
  if (fileError) {
    throw createError({ statusCode: 400, message: fileError })
  }

  const totalsError = validateServiceAttachmentTotals([
    ...session.files.map(f => ({ type: f.type, size: f.size })),
    { type, size: (base64Content.length * 3) / 4 }
  ])
  if (totalsError) {
    throw createError({ statusCode: 400, message: totalsError })
  }

  const fileId = await uploadFileToDrive(session.folderId, filename, contentType, base64Content)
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
