<script setup lang="ts">
const { wooNuxtVersionInfo } = useHelpers();
const { wishlistLink } = useAuth();
</script>

<template>
  <footer class="bg-black text-gray-200 order-last">
    <div class="container flex flex-wrap justify-between gap-12 mt-24 mb-12 md:gap-24">
      <div class="mr-auto">
        <LogoV2 />
        <WebsiteShortDescription />
        <SocialIcons class="mt-8" />
        <LangSwitcher class="mt-8" />
        
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold text-white">Shop with Dragon Electronics</div>
        <div class="text-sm text-gray-300">
          <a class="py-1.5 block hover:text-white transition-colors" href="/">TV</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Built-in Appliances</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Refrigerator</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Washing Machine</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Air Conditioner</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Kitchen Hood</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Audio</a>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="text-sm text-gray-300">
          <!-- <NuxtLink to="/shop?filter=sale[true]" class="py-1.5 block hover:text-white transition-colors">Promo</NuxtLink>
          <NuxtLink to="/shop" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.shop.newArrivals') }}</NuxtLink>
          <NuxtLink to="/shop?orderby=rating&order=ASC&filter=rating[1]" class="py-1.5 block hover:text-white transition-colors">Top rated</NuxtLink>
          <NuxtLink to="/shop?orderby=rating&order=ASC&filter=rating[1]" class="py-1.5 block hover:text-white transition-colors">Best Sellers</NuxtLink>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.shop.giftCards') }}</a> -->
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Microwave Oven</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Vacuum Cleaner</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Dishwasher</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Free Standing Cooker</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Steam Clothing Care</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Fan</a>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Small Appliance</a>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold text-white">{{ $t('messages.general.customerService') }}</div>
        <div class="text-sm text-gray-300">
          <NuxtLink to="/contact" class="py-1.5 block hover:text-white transition-colors">Contact Us</NuxtLink>
          <NuxtLink to="/my-account/" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.account.myAccount') }}</NuxtLink>
          <a href="/" class="py-1.5 block hover:text-white transition-colors">Care & Maintenance</a>
          <a href="/terms-and-conditions#warranty" class="py-1.5 block hover:text-white transition-colors">Warranty Policy</a>
          <a href="/terms-and-conditions#home-delivery" class="py-1.5 block hover:text-white transition-colors">Delivery Policy</a>
          <NuxtLink to="/faq" class="py-1.5 block hover:text-white transition-colors">FAQs</NuxtLink>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold text-white invisible">{{ $t('messages.general.customerService') }}</div>
        <div class="text-sm text-gray-300">
          <NuxtLink to="/my-account/?tab=orders" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.shop.orderHistory') }}</NuxtLink>
          <NuxtLink :to="wishlistLink" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.shop.wishlist') }}</NuxtLink>
          <!-- <a href="/" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.general.newsletter') }}</a> -->
        </div>
      </div>
    </div>
    <div class="container border-t border-gray-700 flex items-center justify-center mb-2">
        <div class="copywrite flex flex-col w-full py-4">
          <p class="text-xs text-gray-400 text-center mb-4 md:hidden">All prices are VAT included</p>
          <div class="flex items-center justify-between w-full">
            <p class="text-xs text-gray-400">
              <a href="https://woonuxt.com" target="_blank" class="hover:text-white transition-colors">Dragon Electronics 2025 V2</a>
              <a href="https://nazeemkhodabux.com" title="Khodabux Nazeem- Senior Full Stack Developer" target="_blank" class="hover:text-white transition-colors">.</a>
            </p>
            <p class="text-xs text-gray-400 text-center hidden md:block">All prices are VAT included</p>
            <div class="flex items-center gap-8">
              <div class="flex gap-4">
                <NuxtLink to="/terms-and-conditions" class="text-xs text-gray-400 hover:text-white hover:underline transition-colors">
                  Terms &amp; Conditions
                </NuxtLink>
                <NuxtLink to="/terms-and-conditions#confidentiality-and-data-protection" class="text-xs text-gray-400 hover:text-white hover:underline transition-colors">
                  Privacy Policy
                </NuxtLink>
              </div>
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
