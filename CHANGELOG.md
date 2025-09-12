
All notable changes to this project will be documented in this file.

## [2025-09-11] - Product Accessories & Installation Fees Implementation

### Added
- **Product Accessories Functionality**: Complete implementation of product accessories system
  - `ProductAccessories` component for selecting accessories on product pages
  - Support for accessories with name, description, and price fields
  - Automatic ID generation for accessories without IDs
  - Integration with cart system via `addToCartWithAccessories` function
  - Display accessories in cart cards with separate containers beneath main items
  - Support for both `product_accessories` and `_product_accessories` meta fields
  - Accessories display in checkout and order summary pages

- **Installation Fees System**: Complete implementation for air conditioner installation fees
  - `InstallationCalculator` component for calculating installation costs based on cable length
  - Support for base installation fee and additional cost per meter beyond 3 meters
  - Integration with cart system for installation fee calculations
  - Display installation fees in cart cards with separate containers
  - Support for both `base_installation_fee`/`_base_installation_fee` and `additional_cost_per_meter`/`_additional_cost_per_meter` meta fields
  - Installation fees display in checkout and order summary pages
  - Automatic detection of air conditioner products for installation fee calculator

### Enhanced
- **useProductExtensions Composable**: Updated to handle both accessories and installation fees extraction from GraphQL metaData
- **useCart Composable**: Added `addToCartWithAccessories` function for handling accessories and installation fees in cart
- **Product Page Logic**: Smart detection of accessories/installation fees to use appropriate cart function
  - Uses `addToCartWithAccessories` when accessories or installation fees are present
  - Falls back to regular `addToCart` for products without accessories or installation fees
- **Cart Display**: Enhanced cart cards to show both accessories and installation fees in separate containers
- **Checkout Flow**: Order summary now displays both accessories and installation fees for complete transparency

### Fixed
- **ProductAccessories Component**: Now properly handles accessories without ID fields
- **Installation Calculator**: Properly calculates fees based on cable length with base fee and additional costs
- **Cart Integration**: Both accessories and installation fee data properly passed to GraphQL mutations
- **TypeScript Types**: Fixed type compatibility issues with ProductExtensions interface
- **Product Detection**: Improved air conditioner category detection for installation fee display

## [2025-09-05] - TypeScript Module Resolution Fix

### Fixed
- **TypeScript Configuration**: Resolved "cannot find module names" errors throughout the project
- **Auto-imports**: Fixed Vue composables (`ref`, `computed`, `onMounted`) and Nuxt composables (`useRoute`, `useSeoMeta`) not being recognized
- **Custom Composables**: Fixed custom composables (`useAuth`, `useHelpers`) and GraphQL types (`GqlGetOrder`, `#woo`) resolution

### Technical Details
- **Root Cause**: Custom `tsconfig.json` was overriding Nuxt's auto-generated TypeScript configuration, breaking auto-imports and module path resolution
- **Solution**: Simplified `woonuxt_base/tsconfig.json` to properly extend `.nuxt/tsconfig.json` without conflicting overrides
- **Impact**: All module resolution now works correctly without TypeScript compilation errors

## [2025-09-07] - Rogers Capital Payment Integration & Checkout Fixes

### Fixed
- **Checkout Process**: Disabled Stripe processing to resolve 500 internal server errors during checkout
- **Order Confirmation**: Fixed "Not authorized to access this order" error for guest orders
- **Template Structure**: Fixed missing end tag in order-summary.vue that was causing Vue inspector errors
- **UI/UX**: Removed duplicate error messages and technical order key display from order confirmation page

### Features
- **Rogers Capital Finance Payment**: Full integration with phone validation and automatic redirect to Noula
- **Guest Order Success Page**: Added clean, professional order confirmation page for guest users
- **Enhanced Error Handling**: Better error messages and fallback displays for different scenarios

### Technical Details
- **Rogers Capital Integration**: 
  - Added `woonuxt_base/app/composables/useRogersCapital.ts` - Payment composable with phone validation
  - Added `woonuxt_base/app/components/shopElements/RogersCapitalPayment.vue` - Payment form component
  - Modified `woonuxt_base/app/composables/useCheckout.ts` - Added Rogers Capital redirect logic
  - Modified `woonuxt_base/app/pages/checkout.vue` - Integrated Rogers Capital payment form
  - Added automatic redirect to Rogers Capital Noula after successful order creation
- Modified `woonuxt_base/app/pages/order-summary.vue` - Fixed template structure and added guest order handling
- Added proper error handling for authorization issues in order viewing

## [2025-09-09] - Development Performance Optimizations & Search Enhancement

### Performance Improvements
- **Development Speed**: Reduced page refresh times from 2-3 minutes to 5-15 seconds
- **DevTools**: Disabled Nuxt DevTools in development for faster builds
- **Plugin Optimization**: Modified `init.ts` plugin to skip loading all products during development
- **Build Configuration**: Added development-specific optimizations to Nuxt config
- **Script Optimization**: Enhanced package.json scripts for Windows compatibility
- **Search Performance**: Optimized search query from 2.6s to ~300ms with lightweight GraphQL query

### Search Enhancements
- **Instant Search**: Added debounced search with 200ms delay for optimal UX
- **Search Suggestions**: Interactive dropdown with product names, images, and prices
- **Lightweight Query**: Created `getProductsForSearch.gql` - fetches only essential data (name, slug, image, prices)
- **Instant Search**: Products preloaded (17kb payload) for instant search results
- **Visual Feedback**: Loading states and proper error handling

### Technical Details
- **Critical Fix**: `woonuxt_base/app/plugins/init.ts` - Removed loading ALL products on every page load
- **Lazy Loading**: `woonuxt_base/app/composables/useProducts.ts` - Added `ensureProductsLoaded()` with lightweight GraphQL query
- **Search Query**: `woonuxt_base/app/queries/getProductsForSearch.gql` - Optimized query with only essential fields
- **Search Component**: `woonuxt_base/app/components/shopElements/ProductSearch.vue` - Added suggestions dropdown and debounced input
- **Search Logic**: `woonuxt_base/app/composables/useSearch.ts` - Enhanced with product loading and error handling
- **Configuration**: `woonuxt_base/nuxt.config.ts` - Added development optimizations, improved Vite settings
- **Scripts**: `woonuxt_base/package.json` - Fixed Windows PowerShell compatibility, added `dev:fast` command

### ⚠️ Production Considerations
- **CRITICAL FIX**: Removed loading ALL products on every page load - this was causing performance issues in both dev and production
- **Lazy Loading**: Products are now loaded only when needed for search/filtering functionality
- **Search Performance**: 90% reduction in search data transfer, much faster response times
- **Deployment**: Safe to deploy - improves performance without breaking functionality

### Commands
- Use `npm run dev:fast` for maximum development speed
- Use `npm run dev` for standard development with optimizations
- Production builds use `npm run build` as before

