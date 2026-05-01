/**
 * Nitro plugin: Fix IPX buffer serialization bug
 *
 * When SWR caches a /_ipx/ response, Nitro serializes the binary Buffer
 * as JSON: {"type":"Buffer","data":[137,80,...]}. On cache hit, this JSON
 * is returned instead of the image. This plugin detects that and converts
 * the serialized Buffer back to binary before it reaches the client.
 *
 * Upstream bug: https://github.com/nitrojs/nitro/issues/1894
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('beforeResponse', (event, response) => {
    if (!event.path?.startsWith('/_ipx/')) return;

    const body = response.body;

    if (
      body &&
      typeof body === 'object' &&
      !Buffer.isBuffer(body) &&
      (body as any).type === 'Buffer' &&
      Array.isArray((body as any).data)
    ) {
      const buffer = Buffer.from((body as any).data);

      const format = event.path.match(/f_(\w+)/)?.[1];
      const contentTypes: Record<string, string> = {
        webp: 'image/webp',
        avif: 'image/avif',
        jpeg: 'image/jpeg',
        jpg: 'image/jpeg',
        png: 'image/png',
        gif: 'image/gif',
      };
      const contentType = contentTypes[format || ''] || 'image/webp';

      event.node.res.setHeader('Content-Type', contentType);
      event.node.res.setHeader('Content-Length', buffer.length);
      event.node.res.end(buffer);
      response.body = null;
    }
  });
});
