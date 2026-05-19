# SEO Head / Meta Tags Audit

> Last updated: 2026-05-19  
> All paths relative to workspace root; app code lives in `woonuxt_base/`  
> ✅ = set | ⚠️ = needs attention | ❌ = missing

**Sitemap / robots implementation:** see `context/seo-sitemap-implementation.md` (Nitro middleware, `@nuxtjs/seo`, shared `buildProductPath`).

---

## Global Configuration

### `woonuxt_base/app/app.config.ts`

| Key | Value |
|-----|-------|
| `siteName` | `Dragon Electronics` |
| `baseUrl` | `https://dragonelectronics.mu` |
| `siteImage` | `https://dragonelectronics.mu/assets/img/banner/banner-about_D.png` ⚠️ *Replace with a dedicated OG image* |
| `description` | ✅ Full brand description |
| `shortDescription` | ✅ Short brand description |

### `woonuxt_base/app/app.vue` — Title Template

```js
useHead({ titleTemplate: `%s - ${siteName}` })
```

All page `title` values feed into this template → final output: `{Page Title} - Dragon Electronics`.

---

## Public Pages

### `/` — `pages/index.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Home - Dragon Electronics` |
| `description` | ✅ From `useAppConfig().description` |
| `og:title` | ✅ `siteName` |
| `og:description` | ✅ `shortDescription` |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `twitter:title` | ✅ `siteName` |
| `twitter:description` | ✅ `shortDescription` |
| `twitter:image` | ✅ `siteImage` |
| `robots` | — (public, inherits default) |
| `canonical` | ✅ `https://dragonelectronics.mu` |

---

### `/about` — `pages/about.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `About Us - Dragon Electronics` |
| `description` | ✅ Brand history description |
| `og:title` | ✅ `About Us` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `https://dragonelectronics.mu/assets/img/banner/banner-about_D.png` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/about` |

---

### `/shop` — `pages/categories.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Product Categories - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/shop` |

---

### `/contact` — `pages/contact.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Contact Us - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ `Contact Us` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/contact` |

---

### `/faq` — `pages/faq.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Frequently Asked Questions - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/faq` |

---

### `/careers` — `pages/careers.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Careers - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ `Careers at Dragon Electronics` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/careers` |

---

### `/service-request` — `pages/service-request.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Service Request - Dragon Electronics` |
| `description` | ✅ Brand-agnostic (removed LG-specific language) |
| `og:title` | ✅ `Book a Service Request` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/service-request` |

---

### `/care-maintenance` — `pages/care-maintenance.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Care & Maintenance - Dragon Electronics` |
| `description` | ✅ Set (video guides focus) |
| `og:title` | ✅ `Care & Maintenance Videos` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/care-maintenance` |

---

### `/care-guide` — `pages/care-guide.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Appliance Care Guides - Dragon Electronics` |
| `description` | ✅ **Unique** — written guides/tips focus |
| `og:title` | ✅ `Appliance Care Guides` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/care-guide` |

---

### `/terms-and-conditions` — `pages/terms-and-conditions.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Terms & Conditions - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/terms-and-conditions` |

---

### `/digital-signage-displays` — `pages/digital-signage-displays.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Digital Signage & Displays - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/digital-signage-displays` |

---

### `/commercial-aircon` — `pages/commercial-aircon.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Commercial Air Conditioning - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/commercial-aircon` |

---

### `/commercial-laundry` — `pages/commercial-laundry.vue`

| Tag | Value |
|-----|-------|
| `<title>` | `Commercial Laundry - Dragon Electronics` |
| `description` | ✅ Set |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/commercial-laundry` |

---

## Dynamic Pages

### `/brand/[slug]` — `pages/brand/[slug].vue`

| Tag | Value |
|-----|-------|
| `<title>` | `{BrandName} Products - Dragon Electronics` |
| `description` | ✅ Dynamic, no product count |
| `og:title` | ✅ `{BrandName} Products` |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/brand/{slug}` |

---

### `/[categorySlug]` — `pages/product-category/[slug].vue`

| Tag | Value |
|-----|-------|
| `<title>` | `{CategoryName} - Dragon Electronics` |
| `description` | ✅ Dynamic, no product count |
| `og:title` | ✅ Set |
| `og:description` | ✅ Set |
| `og:image` | ✅ `siteImage` |
| `twitter:card` | ✅ `summary_large_image` |
| `robots` | — (public) |
| `canonical` | ✅ `https://dragonelectronics.mu/{slug}` |

---

### `/[categorySlug]/[productSlug]` — via `<SEOHead>` component

Handled by `components/generalElements/SEOHead.vue`.

| Tag | Value |
|-----|-------|
| `<title>` | ✅ `product.name` |
| `description` | ✅ Stripped HTML from short/description |
| `og:site_name` | ✅ `SITE_TITLE` env |
| `og:url` | ✅ `{frontEndUrl}{path}` |
| `og:title` | ✅ `product.name` |
| `og:description` | ✅ Stripped description |
| `og:image` | ✅ Sized product image |
| `article:publisher` | ✅ Facebook URL (if `WOO_NUXT_SEO` configured) |
| `twitter:card` | ✅ `summary_large_image` |
| `twitter:site` | ✅ Twitter handle (if configured) |
| `twitter:title/description/image/url` | ✅ All set |
| `canonical` | ✅ `{frontEndUrl}{path}` |
| `robots` | — (public) |

---

## Private / Transactional Pages (noindex)

| Page | Path | `robots` |
|------|------|----------|
| Checkout | `pages/checkout.vue` | ✅ `noindex, nofollow` |
| Order Summary / Received | `pages/order-summary.vue` | ✅ `noindex, nofollow` |
| My Account | `pages/my-account/index.vue` | ✅ `noindex, nofollow` |
| Reset Password | `pages/my-account/lost-password.vue` | ✅ `noindex, nofollow` |
| OAuth Login | `pages/oauth/login/[provider].vue` | ✅ `noindex, nofollow` |
| Wishlist | `pages/wishlist.vue` | ✅ `noindex, nofollow` |

---

## `og:image` Strategy

`og:image` is **intentionally not set** on most pages. When omitted, social crawlers (Facebook, WhatsApp, etc.) pick up the most prominent image on the page — in practice this means the current promotional hero banner, keeping social shares automatically up-to-date with the active campaign.

**Exception — `about.vue`**: has an explicit `og:image` pointing to the branded about-page banner, which is static and intentional.

**Product pages** (`SEOHead.vue`): always set `og:image` explicitly from the product image — correct, should stay as-is.

---

## Remaining Action Items

| Priority | Item |
|----------|------|
| ⚠️ **Medium** | `SEOHead.vue` (product pages) — verify `frontEndUrl` resolves to `https://dragonelectronics.mu` after the `baseUrl` update in `app.config.ts` |
| ⚠️ **Low** | `/digital-signage-displays` and `/commercial-aircon` are content placeholders — update `title`/`description` once real content is added |
| ⚠️ **Low** | Consider `@nuxtjs/sitemap` and a `robots.txt` for full crawl coverage |
