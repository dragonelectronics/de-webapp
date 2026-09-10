/**
 * Resolve elevation + engineer coeff/region for a lat/lng
 * POST /api/ac-calculator/elevation  { lat, lng }
 */

function getElevationCoeff(elevationMeters: number): number {
  if (elevationMeters > 600) return 0.22
  if (elevationMeters >= 200) return 0.225
  return 0.23
}

function getElevationRegion(elevationMeters: number): string {
  if (elevationMeters > 600) return 'Vacoas'
  if (elevationMeters >= 200) return 'R.Hill'
  return 'P.L + Coastal'
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ lat?: number; lng?: number }>(event)
  const lat = Number(body?.lat)
  const lng = Number(body?.lng)

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw createError({ statusCode: 400, message: 'lat and lng are required' })
  }

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    throw createError({ statusCode: 400, message: 'Invalid coordinates' })
  }

  const apiKey = process.env.OPEN_METEO_API_KEY
  const baseUrl = apiKey
    ? 'https://customer-api.open-meteo.com/v1/elevation'
    : 'https://api.open-meteo.com/v1/elevation'

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng)
  })
  if (apiKey) params.set('apikey', apiKey)

  try {
    const response = await $fetch<{ elevation?: number[]; error?: boolean; reason?: string }>(
      `${baseUrl}?${params.toString()}`
    )

    if (response.error || !response.elevation?.length) {
      throw createError({
        statusCode: 502,
        message: response.reason || 'Elevation lookup returned no data'
      })
    }

    const elevationMeters = response.elevation[0]
    if (typeof elevationMeters !== 'number' || Number.isNaN(elevationMeters)) {
      throw createError({ statusCode: 502, message: 'Invalid elevation value' })
    }

    return {
      elevationMeters,
      coeff: getElevationCoeff(elevationMeters),
      region: getElevationRegion(elevationMeters)
    }
  } catch (error: any) {
    if (error?.statusCode) throw error
    console.error('Open-Meteo elevation lookup failed:', error?.message || error)
    throw createError({ statusCode: 502, message: 'Failed to resolve elevation for location' })
  }
})
