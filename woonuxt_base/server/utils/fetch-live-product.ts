const LIVE_PRODUCT_QUERY = `
  query getLiveProduct($slug: ID!) {
    product(id: $slug, idType: SLUG) {
      ... on SimpleProduct {
        stockStatus
        price
        rawPrice: price(format: RAW)
        regularPrice
        rawRegularPrice: regularPrice(format: RAW)
        salePrice
        rawSalePrice: salePrice(format: RAW)
        onSale
      }
      ... on VariableProduct {
        stockStatus
        price
        rawPrice: price(format: RAW)
        regularPrice
        rawRegularPrice: regularPrice(format: RAW)
        salePrice
        rawSalePrice: salePrice(format: RAW)
        onSale
        variations {
          nodes {
            databaseId
            stockStatus
            price
            regularPrice
            salePrice
            rawSalePrice: salePrice(format: RAW)
          }
        }
      }
    }
  }
`

type LiveProductResponse = {
  data?: { product?: Record<string, unknown> | null }
  errors?: Array<{ message: string }>
}

export async function fetchLiveProduct(slug: string) {
  const gqlHost = process.env.GQL_HOST || 'http://localhost:8080/graphql'

  const response = await $fetch<LiveProductResponse>(gqlHost, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { query: LIVE_PRODUCT_QUERY, variables: { slug } },
  })

  if (response.errors?.length) {
    throw createError({
      statusCode: 502,
      statusMessage: response.errors[0]?.message || 'GraphQL error',
    })
  }

  return response.data?.product ?? null
}
