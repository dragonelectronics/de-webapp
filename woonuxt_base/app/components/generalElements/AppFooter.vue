<script setup lang="ts">
const { wooNuxtVersionInfo } = useHelpers();
const { wishlistLink } = useAuth();
</script>

<template>
  <footer class="bg-black text-gray-200 order-last">
    <div class="container flex flex-wrap justify-between gap-12 mt-12 mb-12 md:gap-24">
      <div class="mr-auto">
        <LogoV2 />
        <WebsiteShortDescription />
        <SocialIcons class="mt-8" />
        
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold text-white">Shop with Us</div>
        <div class="text-sm text-gray-300">
          <a class="py-1.5 block hover:text-white transition-colors" href="/menu-aircon">Air Conditioner</a>
          <a href="/audio" class="py-1.5 block hover:text-white transition-colors">Audio</a>
          <a href="/built-in-appliance" class="py-1.5 block hover:text-white transition-colors">Built-In Appliance</a>
          <a href="/dehumidifier" class="py-1.5 block hover:text-white transition-colors">Dehumidifier</a>
          <a href="/dishwashers" class="py-1.5 block hover:text-white transition-colors">Dishwasher</a>
          <a href="/electric-fan" class="py-1.5 block hover:text-white transition-colors">Fan</a>
          <a href="/cooker" class="py-1.5 block hover:text-white transition-colors">Free Standing Cooker</a>
          <a href="/kitchen-hood" class="py-1.5 block hover:text-white transition-colors">Kitchen Hood</a>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="text-sm text-gray-300">
          <div class="mb-1 font-semibold text-white invisible">{{ $t('messages.general.customerService') }}</div>
          <a href="/microwave" class="py-1.5 block hover:text-white transition-colors">Microwave Oven</a>
          <a href="/refrigerator-freezer" class="py-1.5 block hover:text-white transition-colors">Refrigerator & Freezer</a>
          <a href="/small-appliance" class="py-1.5 block hover:text-white transition-colors">Small Appliance</a>
          <a href="/styler-5-2kg-clothing-care-made-in-korea" class="py-1.5 block hover:text-white transition-colors">Steam Clothing Care</a>
          <a href="/tv" class="py-1.5 block hover:text-white transition-colors">TV</a>
          <a href="/vacuum-cleaner" class="py-1.5 block hover:text-white transition-colors">Vacuum Cleaner</a>
          <a href="/washing-machine-dryer" class="py-1.5 block hover:text-white transition-colors">Washer & Dryer</a>
          <a href="/coming-soon" class="py-1.5 block hover:text-white transition-colors">Coming Soon</a>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold text-white">{{ $t('messages.general.customerService') }}</div>
        <div class="text-sm text-gray-300">
          <NuxtLink to="/contact" class="py-1.5 block hover:text-white transition-colors">Contact Us</NuxtLink>
          <NuxtLink to="/service-request" class="py-1.5 block hover:text-white transition-colors">Service Request</NuxtLink>
          <NuxtLink to="/care-maintenance" class="py-1.5 block hover:text-white transition-colors">Care & Maintenance</NuxtLink>
          <a href="/terms-and-conditions#warranty" class="py-1.5 block hover:text-white transition-colors">Warranty Policy</a>
          <a href="/terms-and-conditions#home-delivery" class="py-1.5 block hover:text-white transition-colors">Delivery Policy</a>
          <NuxtLink to="/faq" class="py-1.5 block hover:text-white transition-colors">FAQs</NuxtLink>
          <NuxtLink to="/careers" class="py-1.5 block hover:text-white transition-colors">Careers</NuxtLink>
        </div>
      </div>
      <div class="w-3/7 lg:w-auto">
        <div class="mb-1 font-semibold text-white invisible">{{ $t('messages.general.customerService') }}</div>
        <div class="text-sm text-gray-300">
          <NuxtLink to="/my-account/" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.account.myAccount') }}</NuxtLink>
          <NuxtLink to="/my-account/?tab=orders" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.shop.orderHistory') }}</NuxtLink>
          <NuxtLink :to="wishlistLink" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.shop.wishlist') }}</NuxtLink>
          <!-- <a href="/" class="py-1.5 block hover:text-white transition-colors">{{ $t('messages.general.newsletter') }}</a> -->
        </div>
      </div>
    </div>
    <div class="container border-t border-gray-700 flex items-center justify-center mb-2">
        <div class="copywrite flex flex-col w-full py-4">
          <p class="text-xs text-gray-400 text-center mb-4 md:hidden">All prices include VAT</p>
          <div class="flex items-center justify-between w-full">
            <p class="text-xs text-gray-400">
              <a href="https://woonuxt.com" target="_blank" class="hover:text-white transition-colors">Dragon Electronics 2025 V2</a>
              <a href="https://nazeemkhodabux.com" title="Khodabux Nazeem- Senior Full Stack Developer" target="_blank" class="hover:text-white transition-colors">.</a>
            </p>
            <p class="text-xs text-gray-400 text-center hidden md:block">All prices include VAT</p>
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
