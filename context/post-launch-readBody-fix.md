# Post-Launch: h3 readBody() Broken + FormData Migration

## 2026-05-05 — FormData migration (in progress)

### iOS Safari "TypeError: Load Failed"
After fixing the readBody issue, iOS iPhones still failed when submitting the in-home service form with attachments. Error: `TypeError: Load Failed` (a client-side Safari error). Root cause: iOS Safari's `fetch()` chokes on large JSON bodies containing base64-encoded file data.

### Fix: Switched to FormData (multipart upload)
Replaced base64-in-JSON approach with native `FormData` for all file upload endpoints. Files are now sent as multipart form data (browser-native), and converted to base64 **server-side** for Google Drive upload.

**Server parsing approach** — since h3's `readBody`/`readFormData` are broken, we use the Web API `Request.formData()` piped from the raw Node.js stream:

```typescript
import { Readable } from 'stream'

async function parseFormDataFromRequest(event: any): Promise<FormData> {
  const req = event.node.req
  const headers = new Headers()
  for (const [key, val] of Object.entries(req.headers as Record<string, string | string[]>)) {
    if (val) headers.set(key, Array.isArray(val) ? val.join(', ') : val)
  }
  const webReq = new Request(`http://localhost${req.url || '/'}`, {
    method: 'POST',
    headers,
    body: Readable.toWeb(req) as ReadableStream,
    // @ts-expect-error duplex required for streaming body in Node.js
    duplex: 'half'
  })
  return webReq.formData()
}
```

**Client sends FormData** instead of JSON:
```typescript
const fd = new FormData()
fd.append('firstName', form.firstName)
// ...text fields...
for (const file of labelFiles.value) fd.append('labelFiles', file)
for (const file of mediaFiles.value) fd.append('mediaFiles', file)
await $fetch('/api/service-request', { method: 'POST', body: fd })
```

### Files Modified (FormData migration)
- `woonuxt_base/app/pages/service-request.vue` — FormData client, added HEIC/HEIF/MOV for iOS
- `woonuxt_base/server/api/service-request.post.ts` — FormData server parsing
- `woonuxt_base/app/pages/careers.vue` — FormData client
- `woonuxt_base/server/api/careers.post.ts` — FormData server parsing
- `woonuxt_base/server/api/contact.post.ts` — raw stream JSON (no files, kept as-is)

### Deployment Status
- Build fix pushed (careers.vue had a stray `}` syntax error, fixed)
- **Awaiting deployment + testing** on both .mu and .net domains
- Need to test: carry-in service, in-home service (with attachments on iPhone), contact form, careers form

### iOS File Format Support Added
- Images: JPEG, PNG, HEIC, HEIF, PDF
- Media: MP4, WebM, QuickTime/MOV
- Updated both `accept` attributes and JS validation arrays

---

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

### TODO — Root Cause Investigation
- [ ] Create a test POST endpoint on staging to confirm `readBody()` is still broken
- [ ] Test with `'/api/**': { swr: false }` added to ROOT `nuxt.config.ts` (not just the base layer) — check if this fixes `readBody()`
- [ ] Test removing `'/**': { swr: 300 }` entirely to see if `readBody()` starts working
- [ ] Check h3 version in `package-lock.json` for any recent updates that might have changed behavior
- [ ] If root cause is confirmed as SWR interference, consider switching to a more targeted SWR pattern (e.g. `/products/**`, `/categories/**`) instead of `/**`

### Key Takeaway
For new POST API endpoints: use `parseFormDataFromRequest()` for file uploads, or raw stream + `JSON.parse()` for JSON-only endpoints. Do NOT use h3's `readBody()` until root cause is resolved.
