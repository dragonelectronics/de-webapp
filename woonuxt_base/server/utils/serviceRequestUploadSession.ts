import { randomUUID } from 'node:crypto'

export type ServiceAttachmentType = 'label' | 'media'

export interface UploadedServiceAttachment {
  fileId: string
  filename: string
  contentType: string
  type: ServiceAttachmentType
  size: number
}

interface UploadSession {
  id: string
  folderId: string
  folderLink: string
  createdAt: number
  expiresAt: number
  ip: string
  files: UploadedServiceAttachment[]
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000
const sessions = new Map<string, UploadSession>()

export function pruneExpiredUploadSessions(): void {
  const now = Date.now()
  for (const [id, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(id)
    }
  }
}

export function createUploadSession(folderId: string, folderLink: string, ip: string): UploadSession {
  pruneExpiredUploadSessions()

  const now = Date.now()
  const session: UploadSession = {
    id: randomUUID(),
    folderId,
    folderLink,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
    ip,
    files: []
  }
  sessions.set(session.id, session)
  return session
}

export function getUploadSession(sessionId: string): UploadSession | null {
  pruneExpiredUploadSessions()
  const session = sessions.get(sessionId)
  if (!session) return null
  if (session.expiresAt <= Date.now()) {
    sessions.delete(sessionId)
    return null
  }
  return session
}

export function addFileToUploadSession(sessionId: string, file: UploadedServiceAttachment): UploadSession | null {
  const session = getUploadSession(sessionId)
  if (!session) return null
  session.files.push(file)
  return session
}

export function removeFileFromUploadSession(sessionId: string, fileId: string): UploadedServiceAttachment | null {
  const session = getUploadSession(sessionId)
  if (!session) return null
  const file = session.files.find(f => f.fileId === fileId) || null
  if (!file) return null
  session.files = session.files.filter(f => f.fileId !== fileId)
  return file
}

export function finalizeUploadSession(sessionId: string): UploadSession | null {
  const session = getUploadSession(sessionId)
  if (!session) return null
  sessions.delete(sessionId)
  return session
}
