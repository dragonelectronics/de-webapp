import { createCareersFolder } from '../../utils/googleDrive'
import { createCareersUploadSession } from '../../utils/careersUploadSession'

export default defineEventHandler(async (event) => {
  const clientIp = (getHeader(event, 'x-forwarded-for') ?? '').split(',').at(0)?.trim()
    || (getHeader(event, 'x-real-ip') ?? '').trim()
    || event.node.req.socket?.remoteAddress?.toString()
    || 'unknown'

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
