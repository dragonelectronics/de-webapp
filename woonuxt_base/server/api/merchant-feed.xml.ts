import { getMerchantFeedXml } from '../utils/merchant-feed'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600, s-maxage=3600')

  try {
    return await getMerchantFeedXml()
  } catch (error) {
    console.error('[merchant-feed] Failed to generate feed:', error)
    setResponseStatus(event, 500)
    return '<?xml version="1.0" encoding="UTF-8"?><error>Feed generation failed</error>'
  }
})
