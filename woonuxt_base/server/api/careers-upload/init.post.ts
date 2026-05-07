import { createCareersFolder } from '../../utils/googleDrive'
import { isRateLimited } from '../../utils/inMemoryRateLimiter'
import { extractClientIp } from '../../utils/requestIdentity'
import { createCareersUploadSession } from '../../utils/careersUploadSession'

const CAREERS_INIT_RATE_LIMIT_MAX = 20
const CAREERS_INIT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  const clientIp = extractClientIp(event)

  if (isRateLimited('careers-upload-init', clientIp, CAREERS_INIT_RATE_LIMIT_MAX, CAREERS_INIT_RATE_LIMIT_WINDOW_MS)) {
    throw createError({ statusCode: 429, message: 'Too many upload attempts. Please wait a few minutes and try again.' })
  }

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Indian/Mauritius' }).split('/').reverse().join('-')
  const timeStr = now.toLocaleTimeString('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit' }).replace(':', '-')
  const folderName = `TMP CAREERS ${dateStr} ${timeStr} ${Math.random().toString(36).slice(2, 8)}`

  const { folderId, folderLink } = await createCareersFolder(folderName)
  const session = createCareersUploadSession(folderId, folderLink, clientIp)

  return {
    success: true,
    uploadSessionId: session.id,
    expiresAt: session.expiresAt
  }
})
