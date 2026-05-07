import { uploadFileToCareersDrive } from '../../utils/googleDrive'
import {
  addFileToCareersUploadSession,
  getCareersUploadSession
} from '../../utils/careersUploadSession'
import { isRateLimited } from '../../utils/inMemoryRateLimiter'
import { validateCareerAttachmentFile } from '../../utils/careersAttachmentRules'

const CAREERS_FILE_RATE_LIMIT_MAX = 50
const CAREERS_FILE_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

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
  const filename = body?.filename?.trim() || ''
  const contentType = body?.contentType?.trim() || ''
  const base64Content = body?.content?.trim() || ''

  if (!sessionId || !filename || !contentType || !base64Content) {
    throw createError({ statusCode: 400, message: 'Invalid upload payload.' })
  }

  const session = getCareersUploadSession(sessionId)
  if (!session) {
    throw createError({ statusCode: 410, message: 'Upload session expired. Please re-add your files.' })
  }

  if (isRateLimited('careers-upload-file', sessionId, CAREERS_FILE_RATE_LIMIT_MAX, CAREERS_FILE_RATE_LIMIT_WINDOW_MS)) {
    throw createError({ statusCode: 429, message: 'Too many upload attempts. Please wait a few minutes and try again.' })
  }

  const size = (base64Content.length * 3) / 4
  const fileError = validateCareerAttachmentFile({ filename, size, contentType })
  if (fileError) {
    throw createError({ statusCode: 400, message: fileError })
  }

  const fileId = await uploadFileToCareersDrive(session.folderId, filename, contentType, base64Content)
  if (!fileId) {
    throw createError({ statusCode: 500, message: 'File upload failed. Please try again.' })
  }

  addFileToCareersUploadSession(sessionId, {
    fileId,
    filename,
    contentType,
    size
  })

  return {
    success: true,
    file: {
      fileId,
      filename,
      contentType,
      size
    }
  }
})
