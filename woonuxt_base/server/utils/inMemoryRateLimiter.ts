const stores = new Map<string, Map<string, number[]>>()

function getStore(scope: string): Map<string, number[]> {
  const existing = stores.get(scope)
  if (existing) return existing
  const created = new Map<string, number[]>()
  stores.set(scope, created)
  return created
}

export function isRateLimited(scope: string, key: string, max: number, windowMs: number): boolean {
  const store = getStore(scope)
  const now = Date.now()
  const windowStart = now - windowMs
  const recent = (store.get(key) || []).filter(t => t > windowStart)
  if (recent.length >= max) return true
  recent.push(now)
  store.set(key, recent)
  return false
}
