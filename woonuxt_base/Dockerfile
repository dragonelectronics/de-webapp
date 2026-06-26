FROM node:22.14-alpine AS builder

WORKDIR /app

ARG GQL_HOST=https://be.dragonelectronics.mu/graphql
ARG APP_HOST=https://www.dragonelectronics.mu
ARG WORDPRESS_URL=https://be.dragonelectronics.mu
ARG GTAG_ID=G-GNZ2S6L13B
ARG META_PIXEL_ID=524766092288148
ENV GQL_HOST=$GQL_HOST
ENV APP_HOST=$APP_HOST
ENV GTAG_ID=$GTAG_ID
ENV WORDPRESS_URL=$WORDPRESS_URL
ENV META_PIXEL_ID=$META_PIXEL_ID

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --ignore-scripts && \
    npm rebuild sharp

COPY . .

RUN npx nuxt prepare
RUN npm run build

# --- Production ---
FROM node:22.14-alpine AS runner

WORKDIR /app

COPY --from=builder /app/.output .output

# Override per environment in Dokploy (runtime). Build-time APP_HOST is only a fallback.
ARG APP_HOST=https://www.dragonelectronics.mu
ARG META_PIXEL_ID=524766092288148
ENV APP_HOST=$APP_HOST
ENV NUXT_PUBLIC_FRONT_END_URL=$APP_HOST
# NUXT_PUBLIC_* vars are read by the SSR server at runtime and injected into every page payload
ENV NUXT_PUBLIC_META_PIXEL_ID=$META_PIXEL_ID

ENV NODE_ENV=production
ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3000

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
