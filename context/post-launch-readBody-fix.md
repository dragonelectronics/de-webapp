# Post-Launch: h3 readBody() Broken — Raw Stream Workaround

## 2026-05-05 — readBody() returns undefined for all POST endpoints

### Problem
After domain migration (.net → .mu), all POST API endpoints (`/api/service-request`, `/api/contact`, `/api/careers`) started failing. `readBody()` from h3/Nitro returned `undefined` for every request — even tiny carry-in forms with no attachments.

### Diagnosis Timeline
1. Initially suspected Cloudflare proxy (new domain used CF proxy, old domain was DNS-only)
2. Hosting disabled CF proxy on .mu — still broken
3. Tested old .net domain — also broken (ruled out domain-specific cause)
4. Ran `wget` directly inside Docker container bypassing Traefik — still broken
5. Added diagnostic logging: `getHeader(event, 'content-type')` returned `undefined` even for direct localhost requests
6. Switched to reading `event.node.req` directly (raw Node.js stream) — **worked immediately**

### Root Cause (suspected, not fully confirmed)
h3's `readBody()` and `getHeader()` fail to access the underlying Node.js request data. The raw `event.node.req` stream and headers work fine. Likely related to:
- The `'/**': { swr: 300 }` route rule in `woonuxt_base/nuxt.config.ts` — SWR may wrap the event object in a way that breaks h3's body/header access for POST routes
- The `/api/**` SWR override (`swr: false`) may not be applied correctly during the build, especially with the layer config merging (root `nuxt.config.ts` has its own `nitro` block)

### Fix Applied
Replaced `readBody()` with raw Node.js stream reading in all 3 POST endpoints:

```typescript
const rawBody = await new Promise<string>((resolve, reject) => {
  let data = ''
  event.node.req.on('data', (chunk: Buffer) => { data += chunk.toString() })
  event.node.req.on('end', () => resolve(data))
  event.node.req.on('error', reject)
})

if (!rawBody) {
  throw createError({ statusCode: 400, message: 'Request body is empty. Please try again.' })
}

let body: YourType
try {
  body = JSON.parse(rawBody)
} catch {
  throw createError({ statusCode: 400, message: 'Invalid request format. Please try again.' })
}
```

### Files Modified
- `woonuxt_base/server/api/service-request.post.ts`
- `woonuxt_base/server/api/contact.post.ts`
- `woonuxt_base/server/api/careers.post.ts`

### TODO — Root Cause Investigation
- [ ] Create a test POST endpoint on staging to confirm `readBody()` is still broken
- [ ] Test with `'/api/**': { swr: false }` added to ROOT `nuxt.config.ts` (not just the base layer) — check if this fixes `readBody()`
- [ ] Test removing `'/**': { swr: 300 }` entirely to see if `readBody()` starts working
- [ ] Check h3 version in `package-lock.json` for any recent updates that might have changed behavior
- [ ] If root cause is confirmed as SWR interference, consider switching to a more targeted SWR pattern (e.g. `/products/**`, `/categories/**`) instead of `/**`

### Key Takeaway
When adding new POST API endpoints in this project, use the raw stream pattern above instead of `readBody()` until the root cause is resolved.
