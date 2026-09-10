/**
 * Mapbox forward geocode proxy — Mauritius only (country=mu)
 * GET /api/ac-calculator/places?q=
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q.trim() : ''

  if (q.length < 2) {
    throw createError({ statusCode: 400, message: 'Query must be at least 2 characters' })
  }

  const config = useRuntimeConfig(event)
  const token = (config.public.MAPBOX_TOKEN as string) || process.env.MAPBOX_TOKEN || ''
  if (!token) {
    throw createError({ statusCode: 500, message: 'MAPBOX_TOKEN is not configured' })
  }

  // Bias + hard-bound to Mauritius so street queries don't drift to distant towns
  const proximity = '57.5522,-20.3484'
  const bbox = '56.8,-20.55,57.85,-19.95'

  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json` +
    `?autocomplete=true&country=mu&types=address,neighborhood,locality,place` +
    `&proximity=${proximity}&bbox=${bbox}&limit=5&access_token=${token}`

  try {
    const response = await $fetch<{
      features?: Array<{
        id: string
        place_name: string
        center: [number, number]
      }>
    }>(url)

    const places = (response.features || []).map((feature) => ({
      id: feature.id,
      label: feature.place_name,
      lng: feature.center[0],
      lat: feature.center[1]
    }))

    return { places }
  } catch (error: any) {
    console.error('Mapbox places lookup failed:', error?.message || error)
    throw createError({ statusCode: 502, message: 'Failed to look up address suggestions' })
  }
})
