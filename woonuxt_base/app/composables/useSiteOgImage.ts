/**
 * Absolute URL for the default Open Graph / Twitter share image.
 * Prevents social crawlers from inferring og:image from the header logo.
 */
export function useSiteOgImage() {
  const { baseUrl, siteImage } = useAppConfig();

  return computed(() => {
    const path = siteImage || '/favicon/android-chrome-512x512.png';
    if (path.startsWith('http')) return path;
    return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  });
}
