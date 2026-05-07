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
  const body = await readBody<{
    uploadSessionId?: string
    type?: 'label' | 'media'
    filename?: string
    contentType?: string
    content?: string
  }>(event)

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
