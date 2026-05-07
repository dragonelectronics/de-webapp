import { deleteDriveItem } from '../../utils/googleDrive'
import { removeFileFromUploadSession } from '../../utils/serviceRequestUploadSession'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ uploadSessionId?: string; fileId?: string }>(event)
  const uploadSessionId = body?.uploadSessionId?.trim()
  const fileId = body?.fileId?.trim()

  if (!uploadSessionId || !fileId) {
    throw createError({ statusCode: 400, message: 'Missing uploadSessionId or fileId.' })
  }

  const removed = removeFileFromUploadSession(uploadSessionId, fileId)
  if (!removed) {
    throw createError({ statusCode: 404, message: 'File not found in upload session.' })
  }

  try {
    await deleteDriveItem(fileId)
  } catch (error) {
    console.warn('Could not delete removed file from Drive:', fileId, error)
  }

  return { success: true }
})
