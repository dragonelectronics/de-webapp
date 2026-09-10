/**
 * Mapbox reverse geocode — optional label for a lat/lng
 * GET /api/ac-calculator/reverse?lat=&lng=
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const lat = Number(query.lat)
  const lng = Number(query.lng)

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw createError({ statusCode: 400, message: 'lat and lng are required' })
  }

  const config = useRuntimeConfig(event)
  const token = (config.public.MAPBOX_TOKEN as string) || process.env.MAPBOX_TOKEN || ''
  if (!token) {
    throw createError({ statusCode: 500, message: 'MAPBOX_TOKEN is not configured' })
  }

  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json` +
    `?types=place,locality,neighborhood&country=mu&limit=1&access_token=${token}`

  try {
    const response = await $fetch<{
      features?: Array<{ place_name: string; text?: string }>
    }>(url)

    const feature = response.features?.[0]
    return {
      label: feature?.place_name || feature?.text || 'Current location'
    }
  } catch (error: any) {
    console.error('Mapbox reverse geocode failed:', error?.message || error)
    return { label: 'Current location' }
  }
})
