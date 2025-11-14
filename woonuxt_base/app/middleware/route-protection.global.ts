// List of protected slugs that should never be treated as categories
const protectedSlugs = [
  'about',
  'brand',
  'categories', 
  'checkout',
  'contact',
  'faq',
  'my-account',
  'order-summary',
  'privacy-policy',
  'terms-and-conditions',
  'wishlist',
  'oauth',
  'shop',
  'api',
  'graphql',
  'wp-admin',
  'wp-json',
  'wp-content'
];

export default defineNuxtRouteMiddleware((to) => {
  const firstSegment = to.path.split('/')[1];
  
  // If trying to access a protected route as a category, redirect to 404
  if (firstSegment && protectedSlugs.includes(firstSegment) && to.name === 'product-category-page') {
    return abortNavigation();
  }
});



