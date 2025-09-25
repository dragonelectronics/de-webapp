<script setup lang="ts">
const { wooNuxtVersionInfo } = useHelpers();
const { wishlistLink } = useAuth();
</script>

<template>
  <footer class="bg-white order-last">
    <div class="container flex flex-wrap justify-between gap-12 mt-24 mb-12 md:gap-24">
      <div class="mr-auto">
        <Logo />
        <WebsiteShortDescription />
        <SocialIcons class="mt-8" />
        <LangSwitcher class="mt-8" />
        
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold">Shop with Dragon Electronics</div>
        <div class="text-sm">
          <a class="py-1.5 block" href="/">TV/Audio</a>
          <a href="/" class="py-1.5 block">Built-in Appliances</a>
          <a href="/" class="py-1.5 block">Refrigerator</a>
          <a href="/" class="py-1.5 block">Washing Machine</a>
          <a href="/" class="py-1.5 block">Air Conditioner</a>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold">Products</div>
        <div class="text-sm">
          <NuxtLink to="/products?filter=sale[true]" class="py-1.5 block">Promo</NuxtLink>
          <NuxtLink to="/products" class="py-1.5 block">{{ $t('messages.shop.newArrivals') }}</NuxtLink>
          <NuxtLink to="/products?orderby=rating&order=ASC&filter=rating[1]" class="py-1.5 block">Top rated</NuxtLink>
          <NuxtLink to="/products?orderby=rating&order=ASC&filter=rating[1]" class="py-1.5 block">Best Sellers</NuxtLink>
          <a href="/" class="py-1.5 block">{{ $t('messages.shop.giftCards') }}</a>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold">{{ $t('messages.general.customerService') }}</div>
        <div class="text-sm">
          <NuxtLink to="/contact" class="py-1.5 block">Contact Us</NuxtLink>
          <a href="/" class="py-1.5 block">Care & Maintenance</a>
          <a href="/" class="py-1.5 block">Warranty Policy</a>
          <a href="/" class="py-1.5 block">Delivery Policy</a>
          <NuxtLink to="/faq" class="py-1.5 block">FAQs</NuxtLink>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold">{{ $t('messages.account.myAccount') }}</div>
        <div class="text-sm">
          <NuxtLink to="/my-account/" class="py-1.5 block">{{ $t('messages.account.myAccount') }}</NuxtLink>
          <NuxtLink to="/my-account/?tab=orders" class="py-1.5 block">{{ $t('messages.shop.orderHistory') }}</NuxtLink>
          <NuxtLink :to="wishlistLink" class="py-1.5 block">{{ $t('messages.shop.wishlist') }}</NuxtLink>
          <a href="/" class="py-1.5 block">{{ $t('messages.general.newsletter') }}</a>
        </div>
      </div>
    </div>
    <div class="container border-t flex items-center justify-center mb-4">
        <div class="copywrite flex flex-col md:flex-row w-full items-center justify-between py-4">
          <p class="text-xs text-center md:text-left">
            <a href="https://woonuxt.com" target="_blank">Dragon Electronics 2025 V2</a>
            <a href="https://nazeemkhodabux.com" title="Khodabux Nazeem- Web Developer" target="_blank">.</a>
          </p>
          <div class="flex items-center gap-8 mt-2 md:mt-0">
            <div class="flex items-center gap-2">
              <img src="/images/paymenticons/Image71.png" alt="Juice by MCB" class="h-6 w-auto" />
              <img src="/images/paymenticons/MaskGroup43.png" alt="Rogers Capital" class="h-4 w-auto" />
              <img src="/images/paymenticons/Screenshot 202-2.png" alt="Blink Emtel" class="h-8 mb-4 w-auto" />
            </div>
            <div class="flex gap-4">
              <NuxtLink to="/terms-and-conditions" class="text-xs hover:underline">
                Terms &amp; Conditions
              </NuxtLink>
              <NuxtLink to="/privacy-policy" class="text-xs hover:underline">
                Privacy Policy
              </NuxtLink>
            </div>
          </div>
        </div>
    </div>
  </footer>
</template>

<style scoped lang="postcss">
a {
  @apply hover:underline;
}
</style>
