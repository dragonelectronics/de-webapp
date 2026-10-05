/**
 * When a lazy /_nuxt chunk fails (e.g. origin 503 after deploy), Vue can leave
 * navigation half-done and the loading bar stuck. Reload once so the browser
 * fetches a coherent HTML + asset set.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const key = 'nuxt-chunk-reload';

  const reloadOnce = () => {
    if (sessionStorage.getItem(key) === '1') return;
    sessionStorage.setItem(key, '1');
    reloadNuxtApp({ persistState: true });
  };

  nuxtApp.hook('app:chunkError', () => {
    reloadOnce();
  });

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadOnce();
  });

  const router = useRouter();
  router.afterEach(() => {
    sessionStorage.removeItem(key);
  });
});
