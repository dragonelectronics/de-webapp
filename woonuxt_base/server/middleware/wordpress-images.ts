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
  
  const runtimeConfig = useRuntimeConfig();
  const wordpressBackend = (process.env.WORDPRESS_BACKEND_URL || 
                          runtimeConfig.public?.WORDPRESS_URL || 
                          'https://be.dragonelectronics.net') as string;
  const backendUrl = wordpressBackend.replace(/\/$/, ''); // Remove trailing slash

  let imagePath = '';
  
  // Handle direct /wp-content/uploads/ requests
  if (url.startsWith('/wp-content/uploads/')) {
    imagePath = url;
  } 
  // Handle IPX requests with full WordPress URLs embedded
  // Pattern: /_ipx/w_1280&q_80/https://be.dragonelectronics.net/wp-content/uploads/...
  else if (url.includes('/_ipx/') && url.includes(backendUrl)) {
    try {
      // Decode the URL in case IPX encoded it
      const decodedUrl = decodeURIComponent(url);
      
      // Find the backend URL in the path
      const backendIndex = decodedUrl.indexOf(backendUrl);
      if (backendIndex !== -1) {
        // Extract everything after the backend URL
        const urlPart = decodedUrl.substring(backendIndex + backendUrl.length);
        // Extract the path (everything up to &, ?, or end of string)
        const pathMatch = urlPart.match(/^(\/wp-content\/uploads\/[^&?]+)/);
        if (pathMatch && pathMatch[1]) {
          imagePath = pathMatch[1];
        } else {
          return; // Can't extract path, let Nuxt handle it
        }
      } else {
        return; // Backend URL not found in path
      }
    } catch (e) {
      return; // Error parsing, let Nuxt handle it
    }
  } else {
    return; // Not a WordPress image request
  }

  try {
    // Build the full URL to WordPress backend
    const fullBackendUrl = `${backendUrl}${imagePath}`;
    
    // Fetch the image from WordPress backend
    const response = await fetch(fullBackendUrl, {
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
                        getContentTypeFromUrl(imagePath);

    // Write directly to Node.js response, bypassing Nitro's pipeline
    // so SWR caching never touches binary image data
    event.node.res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    event.node.res.end(Buffer.from(imageBuffer));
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

