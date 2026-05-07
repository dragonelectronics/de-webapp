import { createRequestFolder } from '../../utils/googleDrive'
import { isRateLimited } from '../../utils/inMemoryRateLimiter'
import { extractClientIp } from '../../utils/requestIdentity'
import { createUploadSession } from '../../utils/serviceRequestUploadSession'

const INIT_RATE_LIMIT_MAX = 20
const INIT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  const clientIp = extractClientIp(event)

  if (isRateLimited('service-request-upload-init', clientIp, INIT_RATE_LIMIT_MAX, INIT_RATE_LIMIT_WINDOW_MS)) {
    throw createError({ statusCode: 429, message: 'Too many upload attempts. Please wait a few minutes and try again.' })
  }

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Indian/Mauritius' }).split('/').reverse().join('-')
  const timeStr = now.toLocaleTimeString('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit' }).replace(':', '-')
  const folderName = `TMP ${dateStr} ${timeStr} ${Math.random().toString(36).slice(2, 8)}`

  const { folderId, folderLink } = await createRequestFolder(folderName)
  const session = createUploadSession(folderId, folderLink, clientIp)

  return {
    success: true,
    uploadSessionId: session.id,
    expiresAt: session.expiresAt
  }
})
