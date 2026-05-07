import { deleteCareersDriveItem } from '../../utils/googleDrive'
import { removeFileFromCareersUploadSession } from '../../utils/careersUploadSession'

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

  let body: { uploadSessionId?: string; fileId?: string }
  try {
    body = JSON.parse(rawBody)
  } catch {
    throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
  }

  const uploadSessionId = body?.uploadSessionId?.trim()
  const fileId = body?.fileId?.trim()

  if (!uploadSessionId || !fileId) {
    throw createError({ statusCode: 400, message: 'Missing uploadSessionId or fileId.' })
  }

  const removed = removeFileFromCareersUploadSession(uploadSessionId, fileId)
  if (!removed) {
    throw createError({ statusCode: 404, message: 'File not found in upload session.' })
  }

  try {
    await deleteCareersDriveItem(fileId)
  } catch (error) {
    console.warn('Could not delete removed careers file from Drive:', fileId, error)
  }

  return { success: true }
})
