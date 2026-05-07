import { randomUUID } from 'node:crypto'

export interface UploadedCareerAttachment {
  fileId: string
  filename: string
  contentType: string
  size: number
}

interface CareersUploadSession {
  id: string
  folderId: string
  folderLink: string
  createdAt: number
  expiresAt: number
  ip: string
  files: UploadedCareerAttachment[]
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000
const sessions = new Map<string, CareersUploadSession>()

export function pruneExpiredCareersUploadSessions(): void {
  const now = Date.now()
  for (const [id, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(id)
    }
  }
}

export function createCareersUploadSession(folderId: string, folderLink: string, ip: string): CareersUploadSession {
  pruneExpiredCareersUploadSessions()

  const now = Date.now()
  const session: CareersUploadSession = {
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

export function getCareersUploadSession(sessionId: string): CareersUploadSession | null {
  pruneExpiredCareersUploadSessions()
  const session = sessions.get(sessionId)
  if (!session) return null
  if (session.expiresAt <= Date.now()) {
    sessions.delete(sessionId)
    return null
  }
  return session
}

export function addFileToCareersUploadSession(sessionId: string, file: UploadedCareerAttachment): CareersUploadSession | null {
  const session = getCareersUploadSession(sessionId)
  if (!session) return null
  session.files.push(file)
  return session
}

export function removeFileFromCareersUploadSession(sessionId: string, fileId: string): UploadedCareerAttachment | null {
  const session = getCareersUploadSession(sessionId)
  if (!session) return null
  const file = session.files.find(f => f.fileId === fileId) || null
  if (!file) return null
  session.files = session.files.filter(f => f.fileId !== fileId)
  return file
}

export function finalizeCareersUploadSession(sessionId: string): CareersUploadSession | null {
  const session = getCareersUploadSession(sessionId)
  if (!session) return null
  sessions.delete(sessionId)
  return session
}
