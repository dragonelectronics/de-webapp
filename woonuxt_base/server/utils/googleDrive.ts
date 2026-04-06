import { google } from 'googleapis'
import { Readable } from 'stream'

function getAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Missing GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REFRESH_TOKEN env vars.')
  }

  const auth = new google.auth.OAuth2(clientId, clientSecret)
  auth.setCredentials({ refresh_token: refreshToken })
  return auth
}

export async function createRequestFolder(folderName: string): Promise<{ folderId: string; folderLink: string }> {
  const parentFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID
  if (!parentFolderId) throw new Error('Missing GOOGLE_DRIVE_FOLDER_ID env var.')

  const auth = getAuthClient()
  const drive = google.drive({ version: 'v3', auth })

  const folder = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentFolderId]
    },
    fields: 'id'
  })

  const folderId = folder.data.id!

  // Anyone with the link can view — inherits parent folder's editor access for the team
  await drive.permissions.create({
    fileId: folderId,
    requestBody: { role: 'reader', type: 'anyone' }
  })

  const folderLink = `https://drive.google.com/drive/folders/${folderId}`
  return { folderId, folderLink }
}

export async function uploadFileToDrive(
  folderId: string,
  filename: string,
  contentType: string,
  base64Content: string
): Promise<void> {
  const auth = getAuthClient()
  const drive = google.drive({ version: 'v3', auth })

  const buffer = Buffer.from(base64Content, 'base64')
  const stream = Readable.from(buffer)

  await drive.files.create({
    requestBody: {
      name: filename,
      parents: [folderId]
    },
    media: {
      mimeType: contentType,
      body: stream
    },
    fields: 'id'
  })
}
