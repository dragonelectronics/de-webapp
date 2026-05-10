/**
 * POST multipart FormData with XMLHttpRequest so upload progress works (large attachments).
 * Mirrors typical $fetch error shape where possible (statusCode, data).
 */
export type MultipartFormPostOptions = {
  timeoutMs?: number
  /** 0–100 while bytes are uploading to the server */
  onUploadProgress?: (percent: number) => void
  /** Fired when the request body has finished uploading (server may still be processing). */
  onUploadFinished?: () => void
}

export async function postMultipartFormJson<T extends Record<string, unknown>>(
  url: string,
  formData: FormData,
  opts?: MultipartFormPostOptions
): Promise<T> {
  const timeoutMs = opts?.timeoutMs ?? 180000

  return await new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    let done = false

    const finish = (fn: () => void) => {
      if (done) return
      done = true
      clearTimeout(timer)
      fn()
    }

    const timer = window.setTimeout(() => {
      xhr.abort()
      finish(() =>
        reject(Object.assign(new Error('Submission timed out.'), { code: 'ETIMEDOUT', name: 'AbortError' }))
      )
    }, timeoutMs)

    xhr.upload.addEventListener('progress', (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        opts?.onUploadProgress?.(Math.min(100, Math.round((ev.loaded / ev.total) * 100)))
      }
    })

    xhr.upload.addEventListener('loadend', () => {
      opts?.onUploadFinished?.()
    })

    xhr.addEventListener('load', () => {
      finish(() => {
        const raw = xhr.responseText || ''
        let parsed: Record<string, unknown> | null = null
        try {
          parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : null
        } catch {
          parsed = { message: raw || xhr.statusText || 'Invalid response' }
        }

        const ok = xhr.status >= 200 && xhr.status < 300
        if (!ok) {
          const msg =
            (typeof parsed?.message === 'string' && parsed.message) ||
            xhr.statusText ||
            'Request failed'
          reject(
            Object.assign(new Error(msg), {
              statusCode: xhr.status,
              data: parsed || { message: msg }
            })
          )
          return
        }

        resolve((parsed ?? {}) as T)
      })
    })

    xhr.addEventListener('error', () => {
      finish(() => reject(new Error('Network error')))
    })

    xhr.addEventListener('abort', () => {
      finish(() =>
        reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }))
      )
    })

    xhr.open('POST', url)
    xhr.send(formData)
  })
}
