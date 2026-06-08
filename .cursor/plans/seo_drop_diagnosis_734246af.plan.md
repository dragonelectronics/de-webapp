---
name: SEO Drop Diagnosis
overview: Comprehensive diagnosis of the search metrics drop after migrating from custom PHP WooCommerce to Nuxt/WooNuxt, identifying 10 issues ranked by severity with actionable fixes.
todos:
  - id: fix-listing-middleware
    content: Fix default-listing-sort.global.ts to not redirect during SSR -- apply default sort via client-side state instead of URL redirect
    status: completed
  - id: audit-old-urls
    content: Export 404 URLs from Google Search Console and create comprehensive 301 redirects in legacy-redirects.ts
    status: cancelled
  - id: ssr-product-image
    content: Render primary product image as static <img> outside <ClientOnly>, keep gallery as client enhancement
    status: completed
  - id: add-h1-tags
    content: Add proper <h1> to homepage, category pages, brand pages; fix product desktop H1 visibility
    status: completed
  - id: structured-data
    content: Implement useSchemaOrg() for Product, BreadcrumbList, Organization, and FAQ schema
    status: completed
  - id: fix-breadcrumbs
    content: Move breadcrumbs out of <ClientOnly>, make visible on mobile, add BreadcrumbList JSON-LD
    status: completed
  - id: sitemap-lastmod
    content: Add lastmod timestamps to sitemap XML entries
    status: completed
  - id: ssr-related-products
    content: Move related products fetch from onMounted to setup-level useAsyncGql
    status: completed
  - id: fix-seohead-title
    content: Fix SEOHead.vue site title fallback from 'WooNuxt' to 'Dragon Electronics'
    status: completed
  - id: add-og-url
    content: Add og:url to all non-product pages via useSeoMeta
    status: completed
isProject: false
---

# SEO Metrics Drop — Root Cause Diagnosis

The drop pattern (steady decline starting mid-May, affecting both impressions AND clicks) is consistent with a site migration that introduced multiple compounding SEO problems. Below are the issues ranked by impact.

---

## CRITICAL Issues (Likely Causing the Drop)

### 1. Category/Brand Listing Pages Redirect Away from Clean URLs

**The single most damaging issue.** The global middleware `default-listing-sort.global.ts` redirects ALL category and brand pages during SSR:

```14:27:woonuxt_base/app/middleware/default-listing-sort.global.ts
export default defineNuxtRouteMiddleware((to) => {
  if (isSeoFilePath(to.path)) return
  if (!to.name || !listingRouteNames.has(to.name as string)) return
  if (to.query.orderby || to.query.order) return
  return navigateTo(
    { path: to.path, query: { ...to.query, orderby: 'price', order: 'ASC' } },
    { replace: true },
  )
})
```

**What happens:**
- Googlebot requests `/tv` (the URL in the sitemap and canonical)
- SSR middleware fires a 302 redirect to `/tv?orderby=price&order=ASC`
- The canonical tag on the redirected page points back to `/tv` (without params)
- Google sees a **redirect loop signal**: canonical says X, but X redirects to Y

**This affects every category page and every brand page** -- your highest-value landing pages for organic search.

**Fix:** Remove the server-side redirect. Set default sort via component state/`useState()` instead, so the URL stays clean and sort is applied client-side.

---

### 2. Incomplete Redirect Coverage from Old URLs

~130 legacy redirects are configured in [legacy-redirects.ts](woonuxt_base/app/config/legacy-redirects.ts), mostly covering SKU shortcodes (e.g. `/S12EQ` -> full product URL) and old menu paths (e.g. `/menu-tv` -> `/tv`).

**But the old custom PHP WooCommerce site likely had hundreds of indexed product URLs** (e.g. `/product/some-slug`, `/product-category/some-slug`, or whatever the old structure was) that have no redirects and now 404. Google sees this as massive content loss.

**Fix:** Export the full list of old indexed URLs from Google Search Console (Pages report -> filter by "Not found 404"). Create 301 redirects for all high-traffic old URLs.

---

### 3. Product Images Invisible to Crawlers

Product image gallery is wrapped in `<ClientOnly>` with a loading placeholder:

```791:804:woonuxt_base/app/pages/product/[slug].vue
<ClientOnly>
  <LazyProductImageGalleryNoSale ... />
  <template #fallback>
    <div class="... animate-pulse ...">
      <span class="text-gray-500">Loading images...</span>
    </div>
  </template>
</ClientOnly>
```

Googlebot's initial HTML parse sees "Loading images..." instead of actual `<img>` tags with alt text. Product images are a **key ranking signal** for e-commerce.

**Fix:** Render the primary product image as a static `<img>` outside `<ClientOnly>`. Keep the interactive gallery as a client-side enhancement.

---

## HIGH Impact Issues

### 4. Missing H1 Tags on Core Landing Pages

- **Homepage** (`index.vue`): No `<h1>` at all
- **Category pages** (`product-category/[slug].vue`): Category name is a styled `<span>`, not `<h1>`
- **Brand pages** (`brand/[slug].vue`): No `<h1>`
- **Product pages**: Desktop `<h1>` is inside `<ClientOnly>` (no fallback); mobile `<h1>` exists but is `display: none` at >= 999px

Google uses H1 as a primary signal for page topic. Missing H1 on your main landing pages weakens topical relevance.

**Fix:** Add proper `<h1>` tags to homepage, category, and brand pages. Move product desktop H1 outside `<ClientOnly>`.

---

### 5. Zero Structured Data (JSON-LD)

Despite `@nuxtjs/seo` bundling `nuxt-schema-org`, **no structured data is implemented**:

- No **Product** schema (price, availability, reviews) -- means no rich snippets in search results
- No **BreadcrumbList** schema
- No **Organization** / **LocalBusiness** schema
- No **FAQ** schema on the FAQ page

Rich snippets directly impact CTR, which correlates with the click drop you're seeing.

**Fix:** Implement `useSchemaOrg()` for Product, BreadcrumbList, Organization, and FAQ pages.

---

### 6. Breadcrumbs Are Client-Only and Desktop-Only

```697:703:woonuxt_base/app/pages/product/[slug].vue
<ClientOnly>
  <Breadcrumb ... class="hidden lg:flex ..." />
</ClientOnly>
```

Breadcrumbs are not in the SSR HTML at all, and even when rendered, they're hidden on mobile (`hidden lg:flex`). This means:
- Googlebot never sees breadcrumb navigation links
- No breadcrumb internal linking signals
- No breadcrumb schema for rich results

---

## MEDIUM Impact Issues

### 7. Sitemap Has No `lastmod` Timestamps

The sitemap XML builder in [sitemap-xml.ts](woonuxt_base/server/utils/sitemap-xml.ts) outputs `<loc>`, `<changefreq>`, and `<priority>` but **no `<lastmod>`**. Google uses `lastmod` to prioritize recrawling. Without it, Google has to guess when content changed.

### 8. Related Products Fetched Client-Only

Related products are fetched in `onMounted()` and wrapped in `<ClientOnly>`. This means zero internal linking signals from related product sections in the SSR HTML.

### 9. Product SEOHead Uses Wrong Site Title

[SEOHead.vue](woonuxt_base/app/components/generalElements/SEOHead.vue) falls back to `'WooNuxt'` instead of `'Dragon Electronics'` when `SITE_TITLE` env is not set:

```
process.env.SITE_TITLE ?? 'WooNuxt'
```

### 10. `og:url` Missing on Most Pages

Only product pages set `og:url` via `SEOHead.vue`. All other pages (homepage, categories, brands, static pages) omit it, which can confuse social sharing and some crawlers.

---

## What's Working Well

- SSR is enabled globally (`ssr: true`)
- Product/category data is fetched server-side via `useAsyncGql()`
- Canonical URLs are set on all major page types
- `robots.txt` and `sitemap.xml` are properly served
- Private pages (cart, checkout, account) are correctly `noindex`
- Legacy redirects are 301 (correct status code)
- Title templates and meta descriptions are set

---

## Recommended Fix Priority

1. **Fix the listing middleware redirect** (Critical -- affects all category/brand pages)
2. **Audit and add missing 301 redirects** from old URLs (Critical -- requires GSC data export)
3. **SSR the primary product image** outside ClientOnly (Critical -- affects all product pages)
4. **Add H1 tags** to homepage, category, brand pages (High)
5. **Implement Product structured data** with `useSchemaOrg()` (High)
6. **Move breadcrumbs out of ClientOnly**, add BreadcrumbList schema (High)
7. **Add `lastmod` to sitemap** (Medium)
8. **Move related products fetch to SSR** (Medium)
9. **Fix SEOHead site title fallback** (Low)
10. **Add `og:url` to non-product pages** (Low)
