export function normalizeIp(ip: string): string {
  return ip.replace(/^::ffff:/, '').trim()
}

export function extractClientIp(event: any): string {
  const xForwardedFor = (getHeader(event, 'x-forwarded-for') ?? '').split(',').at(0)?.trim() || ''
  const xRealIp = (getHeader(event, 'x-real-ip') ?? '').trim()
  const cfConnectingIp = (getHeader(event, 'cf-connecting-ip') ?? '').trim()
  const remoteIp = event.node.req.socket?.remoteAddress?.toString() || ''
  return normalizeIp(xForwardedFor || xRealIp || cfConnectingIp || remoteIp || 'unknown')
}

export function isLikelySharedProxyIp(ip: string): boolean {
  const octets = ip.split('.').map(Number)
  const isPrivate172 = octets.length === 4
    && octets[0] === 172
    && Number.isInteger(octets[1])
    && octets[1] >= 16
    && octets[1] <= 31

  return !ip
    || ip === 'unknown'
    || ip === '127.0.0.1'
    || ip === '::1'
    || ip.startsWith('10.')
    || ip.startsWith('192.168.')
    || isPrivate172
}
