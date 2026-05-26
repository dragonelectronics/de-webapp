/**
 * Meta Pixel plugin (client-only).
 * - Injects the fbq base snippet once on app start.
 * - Fires PageView on every client-side route change.
 * - Does nothing when META_PIXEL_ID is not set (safe for local dev without a pixel).
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const pixelId = config.public.META_PIXEL_ID as string;

  // DEBUG — remove after confirming pixel loads
  console.log('[meta-pixel] plugin running, pixelId:', pixelId || '(empty)');

  if (!pixelId) return;

  // Standard Meta Pixel base code
  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [] as any[];
    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s.parentNode!.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  const fbq = (window as any).fbq;
  fbq('init', pixelId);

  // router.afterEach fires for the initial navigation too, so we don't need
  // a manual fbq('track', 'PageView') here — that would double-fire on first load.
  const router = useRouter();
  router.afterEach(() => {
    fbq('track', 'PageView');
  });
});
