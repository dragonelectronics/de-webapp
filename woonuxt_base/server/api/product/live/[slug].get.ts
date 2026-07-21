import { fetchLiveProduct } from '~/server/utils/fetch-live-product'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Product slug required' })
  }

  setResponseHeaders(event, {
    'Cache-Control': 'no-store',
  })

  return fetchLiveProduct(slug)
})
