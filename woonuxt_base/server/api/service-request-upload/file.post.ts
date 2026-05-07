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
  const parts = await readMultipartFormData(event)
  if (!parts || parts.length === 0) {
    throw createError({ statusCode: 400, message: 'No upload data received.' })
  }

  const sessionId = parts.find(p => p.name === 'uploadSessionId')?.data?.toString('utf8') || ''
  const type = parts.find(p => p.name === 'type')?.data?.toString('utf8') as 'label' | 'media' | ''
  const filePart = parts.find(p => p.name === 'file' && p.filename && p.data)

  if (!sessionId || (type !== 'label' && type !== 'media') || !filePart?.filename || !filePart.type || !filePart.data) {
    throw createError({ statusCode: 400, message: 'Invalid upload payload.' })
  }

  const session = getUploadSession(sessionId)
  if (!session) {
    throw createError({ statusCode: 410, message: 'Upload session expired. Please re-add your files.' })
  }

  const fileError = validateServiceAttachmentFile({
    filename: filePart.filename,
    size: filePart.data.length,
    contentType: filePart.type,
    type
  })
  if (fileError) {
    throw createError({ statusCode: 400, message: fileError })
  }

  const totalsError = validateServiceAttachmentTotals([
    ...session.files.map(f => ({ type: f.type, size: f.size })),
    { type, size: filePart.data.length }
  ])
  if (totalsError) {
    throw createError({ statusCode: 400, message: totalsError })
  }

  const base64Content = filePart.data.toString('base64')
  const fileId = await uploadFileToDrive(session.folderId, filePart.filename, filePart.type, base64Content)
  if (!fileId) {
    throw createError({ statusCode: 500, message: 'File upload failed. Please try again.' })
  }

  addFileToUploadSession(sessionId, {
    fileId,
    filename: filePart.filename,
    contentType: filePart.type,
    type,
    size: filePart.data.length
  })

  return {
    success: true,
    file: {
      fileId,
      filename: filePart.filename,
      contentType: filePart.type,
      type,
      size: filePart.data.length
    }
  }
})
