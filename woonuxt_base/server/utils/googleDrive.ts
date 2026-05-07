import { drive as createDriveClient, auth as googleAuth } from '@googleapis/drive'
import { Readable } from 'stream'

function getAuthClient(clientId: string, clientSecret: string, refreshToken: string) {
  const auth = new googleAuth.OAuth2(clientId, clientSecret)
  auth.setCredentials({ refresh_token: refreshToken })
  return auth
}

function getServiceAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Missing GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REFRESH_TOKEN env vars.')
  }
  return getAuthClient(clientId, clientSecret, refreshToken)
}

function getCareersAuthClient() {
  const clientId = process.env.GOOGLE_CAREERS_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CAREERS_CLIENT_SECRET
  const refreshToken = process.env.GOOGLE_CAREERS_REFRESH_TOKEN
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Missing GOOGLE_CAREERS_CLIENT_ID, GOOGLE_CAREERS_CLIENT_SECRET, or GOOGLE_CAREERS_REFRESH_TOKEN env vars.')
  }
  return getAuthClient(clientId, clientSecret, refreshToken)
}

export async function createRequestFolder(folderName: string): Promise<{ folderId: string; folderLink: string }> {
  const parentFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID
  if (!parentFolderId) throw new Error('Missing GOOGLE_DRIVE_FOLDER_ID env var.')

  const auth = getServiceAuthClient()
  const drive = createDriveClient({ version: 'v3', auth })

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
  const auth = getServiceAuthClient()
  const drive = createDriveClient({ version: 'v3', auth })

  const buffer = Buffer.from(base64Content, 'base64')
  const stream = Readable.from(buffer)

  await drive.files.create({
    requestBody: { name: filename, parents: [folderId] },
    media: { mimeType: contentType, body: stream },
    fields: 'id'
  })
}

/**
 * Upload a raw Buffer directly to Drive — used by the pre-upload endpoint.
 * Returns the Drive file ID so it can be stored in the token map.
 */
export async function uploadFileBufferToDrive(
  folderId: string,
  filename: string,
  contentType: string,
  buffer: Buffer
): Promise<string> {
  const auth = getServiceAuthClient()
  const drive = createDriveClient({ version: 'v3', auth })

  const stream = Readable.from(buffer)
  const response = await drive.files.create({
    requestBody: { name: filename, parents: [folderId] },
    media: { mimeType: contentType, body: stream },
    fields: 'id'
  })

  return response.data.id!
}

/**
 * Move a Drive file from its current parent folder into a new named folder.
 * Used at submit time to organise pre-uploaded staging files.
 */
export async function moveFileToDriveFolder(
  fileId: string,
  targetFolderId: string,
  sourceFolderId: string
): Promise<void> {
  const auth = getServiceAuthClient()
  const drive = createDriveClient({ version: 'v3', auth })

  await drive.files.update({
    fileId,
    addParents: targetFolderId,
    removeParents: sourceFolderId,
    requestBody: {}
  })
}

// --- Careers Drive (separate Google account) ---

export async function createCareersFolder(folderName: string): Promise<{ folderId: string; folderLink: string }> {
  const parentFolderId = process.env.GOOGLE_DRIVE_CAREERS_FOLDER_ID
  if (!parentFolderId) throw new Error('Missing GOOGLE_DRIVE_CAREERS_FOLDER_ID env var.')

  const auth = getCareersAuthClient()
  const drive = createDriveClient({ version: 'v3', auth })

  const folder = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentFolderId]
    },
    fields: 'id'
  })

  const folderId = folder.data.id!

  await drive.permissions.create({
    fileId: folderId,
    requestBody: { role: 'reader', type: 'anyone' }
  })

  const folderLink = `https://drive.google.com/drive/folders/${folderId}`
  return { folderId, folderLink }
}

export async function uploadFileToCareersDrive(
  folderId: string,
  filename: string,
  contentType: string,
  base64Content: string
): Promise<void> {
  const auth = getCareersAuthClient()
  const drive = createDriveClient({ version: 'v3', auth })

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
