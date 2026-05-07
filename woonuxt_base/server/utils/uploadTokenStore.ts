/**
 * Shared in-memory upload token store (single-server deployment).
 * Each token maps to a Drive file that was pre-uploaded before form submission.
 * Tokens expire after 30 minutes and are purged lazily on each access.
 */

export interface UploadedFileRecord {
  driveFileId: string
  filename: string
  contentType: string
  type: 'label' | 'media'
  createdAt: number
}

const TOKEN_TTL_MS = 30 * 60 * 1000 // 30 minutes

// Module-level map — shared across all requests in the same Node process
const store = new Map<string, UploadedFileRecord>()

function purgeExpired(): void {
  const cutoff = Date.now() - TOKEN_TTL_MS
  for (const [token, record] of store.entries()) {
    if (record.createdAt < cutoff) store.delete(token)
  }
}

export function storeUploadToken(
  token: string,
  record: Omit<UploadedFileRecord, 'createdAt'>
): void {
  purgeExpired()
  store.set(token, { ...record, createdAt: Date.now() })
}

export function resolveUploadToken(token: string): UploadedFileRecord | null {
  purgeExpired()
  return store.get(token) ?? null
}

export function deleteUploadToken(token: string): void {
  store.delete(token)
}
