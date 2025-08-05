import Redis from 'ioredis';

let redis: Redis | null = null;

export function useCache() {
  // Initialize Redis connection
  const initRedis = () => {
    if (!redis && !import.meta.env.SSR) {
      redis = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        maxRetriesPerRequest: 3,
      });
    }
    return redis;
  };

  // Cache product data
  const cacheProduct = async (key: string, data: any, ttl: number = 3600) => {
    const client = initRedis();
    if (client) {
      await client.setex(key, ttl, JSON.stringify(data));
    }
  };

  // Get cached product data
  const getCachedProduct = async (key: string) => {
    const client = initRedis();
    if (client) {
      const data = await client.get(key);
      return data ? JSON.parse(data) : null;
    }
    return null;
  };

  // Cache cart data
  const cacheCart = async (sessionId: string, cartData: any) => {
    const client = initRedis();
    if (client) {
      await client.setex(`cart:${sessionId}`, 7200, JSON.stringify(cartData));
    }
  };

  // Get cached cart data
  const getCachedCart = async (sessionId: string) => {
    const client = initRedis();
    if (client) {
      const data = await client.get(`cart:${sessionId}`);
      return data ? JSON.parse(data) : null;
    }
    return null;
  };

  // Clear cache by pattern
  const clearCache = async (pattern: string) => {
    const client = initRedis();
    if (client) {
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(...keys);
      }
    }
  };

  // Cache GraphQL responses
  const cacheGraphQLResponse = async (query: string, variables: any, response: any, ttl: number = 1800) => {
    const client = initRedis();
    if (client) {
      const key = `gql:${Buffer.from(query + JSON.stringify(variables)).toString('base64')}`;
      await client.setex(key, ttl, JSON.stringify(response));
    }
  };

  // Get cached GraphQL response
  const getCachedGraphQLResponse = async (query: string, variables: any) => {
    const client = initRedis();
    if (client) {
      const key = `gql:${Buffer.from(query + JSON.stringify(variables)).toString('base64')}`;
      const data = await client.get(key);
      return data ? JSON.parse(data) : null;
    }
    return null;
  };

  return {
    initRedis,
    cacheProduct,
    getCachedProduct,
    cacheCart,
    getCachedCart,
    clearCache,
    cacheGraphQLResponse,
    getCachedGraphQLResponse,
  };
} 