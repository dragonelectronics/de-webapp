/**
 * Nuxt Server Middleware: WordPress Image Proxy
 * 
 * Proxies /wp-content/uploads/ requests to WordPress backend
 * This makes images appear to come from the same domain as the frontend
 * 
 * Benefits:
 * - Cleaner URLs (no need for Traefik configuration)
 * - Better for Nuxt Image optimization
 * - Easy to update when moving to .com domain
 */

export default defineEventHandler(async (event) => {
  const url = event.node.req.url || '';
  
  // Only handle WordPress uploads path
  if (!url.startsWith('/wp-content/uploads/')) {
    return; // Let Nuxt handle other routes
  }

  const runtimeConfig = useRuntimeConfig();
  
  // Get WordPress backend URL from environment or default to staging
  // Update this when moving to .com domain
  const wordpressBackend = process.env.WORDPRESS_BACKEND_URL || 
                          runtimeConfig.public?.WORDPRESS_URL || 
                          'https://be.dragonelectronics.net';

  try {
    // Build the full URL to WordPress backend
    const backendUrl = `${wordpressBackend}${url}`;
    
    // Fetch the image from WordPress backend
    const response = await fetch(backendUrl, {
      headers: {
        'User-Agent': 'Nuxt-Image-Proxy/1.0',
        // Forward any relevant headers
        'Accept': event.node.req.headers.accept || 'image/*',
      },
    });

    if (!response.ok) {
      // If image not found, return 404
      if (response.status === 404) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Image not found',
        });
      }
      throw createError({
        statusCode: response.status,
        statusMessage: 'Failed to fetch image',
      });
    }

    // Get the image data
    const imageBuffer = await response.arrayBuffer();
    
    // Get content type from response or infer from file extension
    const contentType = response.headers.get('content-type') || 
                        getContentTypeFromUrl(url);

    // Set appropriate headers
    setHeader(event, 'Content-Type', contentType);
    setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable'); // Cache for 1 year
    setHeader(event, 'X-Content-Type-Options', 'nosniff');
    
    // Return the image
    return new Uint8Array(imageBuffer);
  } catch (error: any) {
    // If it's already a createError, rethrow it
    if (error.statusCode) {
      throw error;
    }
    
    // Otherwise, return 500
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to proxy image',
    });
  }
});

/**
 * Infer content type from file extension
 */
function getContentTypeFromUrl(url: string): string {
  const extension = url.split('.').pop()?.toLowerCase();
  
  const contentTypes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    avif: 'image/avif',
    ico: 'image/x-icon',
  };
  
  return contentTypes[extension || ''] || 'application/octet-stream';
}

