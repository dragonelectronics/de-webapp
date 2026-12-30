<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Contact Us',
  description: 'Get in touch with Dragon Electronics. Visit our shops across Mauritius or contact us via phone, email, or contact form.',
  ogTitle: 'Contact Us',
  ogDescription: 'Get in touch with Dragon Electronics. Visit our shops across Mauritius or contact us via phone, email, or contact form.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/contact` }],
});

// Form state
const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  subject: '',
  message: ''
})

const isSubmitting = ref(false)
const submitMessage = ref('')
const submitError = ref('')

// Form validation
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const isFormValid = computed(() => {
  return (
    form.firstName.trim() &&
    form.lastName.trim() &&
    emailRegex.test(form.email) &&
    form.subject.trim() &&
    form.message.trim()
  )
})

// Form submit handler
const handleSubmit = async () => {
  if (!isFormValid.value) {
    submitError.value = 'Please fill in all required fields correctly.'
    return
  }

  isSubmitting.value = true
  submitError.value = ''
  submitMessage.value = ''

  try {
    // Call the API endpoint
    const response = await $fetch('/api/contact', {
      method: 'POST',
      body: form
    })

    submitMessage.value = 'Thank you! Your message has been sent successfully. We\'ll get back to you within 24 hours.'
    
    // Reset form
    form.firstName = ''
    form.lastName = ''
    form.email = ''
    form.phone = ''
    form.subject = ''
    form.message = ''

    // Clear success message after 5 seconds
    setTimeout(() => {
      submitMessage.value = ''
    }, 5000)
  } catch (error: any) {
    submitError.value = error?.data?.message || error?.message || 'Failed to send message. Please try again later.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
                <div class="container">
      <NuxtLink class="block mb-10">
        <img src="/images/hero/eoyp/DesktopWEBClosureHours.webp"
          alt="LG TV QNED AI MiniLED 65" loading="lazy" decoding="async"
          class="hidden md:block w-full object-cover rounded-[20px] border-2 border-white">
        <img src="/images/hero/eoyp/MOBILEBANNERWEBCLOSURE.webp"
          alt="LG TV QNED AI MiniLED 65" loading="lazy" decoding="async"
          class="md:hidden w-full object-cover rounded-[20px] border-2 border-white">
      </NuxtLink>
    </div>
    <main class="container mx-auto px-4 py-8">
      <!-- Hero Section -->
      <section class="text-center mb-12">
        <h1 class="text-3xl md:text-4xl font-bold mb-4">Find Us</h1>
        <p class="text-lg text-gray-500 max-w-2xl mx-auto">
          Visit any of our 9 shops across Mauritius or get in touch with us.
        </p>
      </section>

      <!-- Map Section: landscape = 4/12 CRT+Service Centre left, 8/12 map right -->
      <section class="mb-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <!-- Left (4/12): CRT + Service Centre - shown beside map on landscape -->
          <div class="lg:col-span-4 space-y-4 order-2 lg:order-1">
            <!-- Customer Relationship Team -->
            <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-4 border-b">
              <h3 class="text-lg font-semibold">Customer Relationship Team</h3>
            </div>
            <div class="p-4 space-y-3">
              <div class="flex items-start gap-3">
                <Icon name="ion:time" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Business Hours</h4>
                  <p class="text-gray-500">Mon to Fri: 08:00 - 17:00</p>
                  <p class="text-gray-500">Weekend & Public Holidays: Closed</p>
                </div>
              </div>
              
              <div>
                <div class="flex items-center gap-2 mb-2">
                  <Icon name="ion:logo-whatsapp" class="w-5 h-5 text-primary flex-shrink-0" />
                  <h4 class="font-semibold">WhatsApp</h4>
                </div>
                <div class="space-y-1 ml-7">
                  <div>
                    <span class="text-sm text-gray-600">Christine:</span>
                    <a href="https://wa.me/23052526721" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline ml-1">+230 5252-6721</a>
                  </div>
                  <div>
                    <span class="text-sm text-gray-600">Natasha:</span>
                    <a href="https://wa.me/23052526712" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline ml-1">+230 5252-6712</a>
                  </div>
                  <div>
                    <span class="text-sm text-gray-600">Anusha:</span>
                    <a href="https://wa.me/23052881888" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline ml-1">+230 5288-1888</a>
                  </div>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:mail" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Email Address</h4>
                  <a href="mailto:webmail@dragonelectronics.mu" class="text-gray-500 hover:text-primary transition-colors">webmail@dragonelectronics.mu</a>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:logo-facebook" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Facebook</h4>
                  <a href="https://m.me/dragonelectronics" target="_blank" rel="noopener noreferrer" class="text-gray-500 hover:text-primary transition-colors">Chat with us on Messenger</a>
                </div>
              </div>
            </div>
            </div>

            <!-- Service Centre -->
            <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-4 border-b">
              <h3 class="text-lg font-semibold">Service Centre</h3>
            </div>
            <div class="p-4 space-y-3">
              <div class="flex items-start gap-3">
                <Icon name="ion:time" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Business Hours</h4>
                  <p class="text-gray-500">Mon to Fri: 08:00 - 17:00</p>
                  <p class="text-gray-500">Weekend & Public Holidays: Closed</p>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:location" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Location</h4>
                  <a href="https://maps.app.goo.gl/FA47qg9sPMsQzNbX7" target="_blank" rel="noopener noreferrer" class="text-gray-500 hover:text-primary transition-colors block">
                    Ground Floor Dragon House<br>Pump Road, Roche Bois 11601<br>Republic of Mauritius  
                  </a>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:call" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Telephone</h4>
                  <a href="tel:+2302061888" class="text-gray-500 hover:text-primary transition-colors">+230 206-1888</a>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:logo-whatsapp" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">WhatsApp</h4>
                  <a href="https://wa.me/23059611888" target="_blank" rel="noopener noreferrer" class="text-gray-500 hover:text-primary transition-colors">+230 5961-1888</a>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:mail" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Email Address</h4>
                  <a href="mailto:infodesk@dragonelectronics.mu" class="text-gray-500 hover:text-primary transition-colors">infodesk@dragonelectronics.mu</a>
                </div>
              </div>
            </div>
            </div>
          </div>

          <!-- Right (8/12): Map - stretches to match left column height on landscape -->
          <div class="lg:col-span-8 order-1 lg:order-2 flex flex-col min-h-[400px] lg:min-h-0">
            <ClientOnly>
              <div class="bg-white rounded-lg border shadow-sm flex flex-col flex-1 min-h-0">
                <div class="p-4 lg:p-6 border-b flex-shrink-0">
                  <h3 class="flex items-center gap-2 text-lg font-semibold">
                    <Icon name="ion:location" class="w-5 h-5 text-primary" />
                    Our Shop Locations
                  </h3>
                </div>
                <div class="p-4 lg:p-6 flex-1 min-h-0">
                  <MapboxMap class-name="h-full min-h-[340px] lg:min-h-[400px]" />
                </div>
              </div>
              <template #fallback>
                <div class="bg-white rounded-lg border shadow-sm flex flex-col flex-1 min-h-[400px]">
                  <div class="flex-1 min-h-[360px] bg-gray-100 rounded-lg flex items-center justify-center">
                    <p class="text-gray-500">Loading map...</p>
                  </div>
                </div>
              </template>
            </ClientOnly>
          </div>
        </div>
      </section>

      <!-- Contact Information & Form -->
      <div class="grid lg:grid-cols-2 gap-8 mb-12 items-start">
        <!-- Left Column: Warehouse (CRT + Service Centre moved to map section) -->
        <div class="space-y-4">
          <!-- Warehouse -->
          <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-4 border-b">
              <h3 class="text-lg font-semibold">Warehouse</h3>
            </div>
            <div class="p-4 space-y-3">
              <div class="flex items-start gap-3">
                <Icon name="ion:time" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Business Hours</h4>
                  <p class="text-gray-500">Mon to Fri: 08:00 - 16:00</p>
                  <p class="text-gray-500">Sat: 08:00 - 12:00</p>
                  <p class="text-gray-500">Sun & Public Holidays: Closed</p>
                </div>
              </div>
              
              <div class="flex items-start gap-3">
                <Icon name="ion:location" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Location</h4>
                  <a href="https://goo.gl/maps/pwhwHk69NBZ488qg8" target="_blank" rel="noopener noreferrer" class="text-gray-500 hover:text-primary transition-colors block">
                    Ground Floor Dragon House<br>Pump Road, Roche Bois 11601<br>Republic of Mauritius
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- General Enquiry -->
          <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-4 border-b">
              <h3 class="text-lg font-semibold">General Enquiry</h3>
            </div>
            <div class="p-4 space-y-3">
              <div class="flex items-start gap-3">
                <Icon name="ion:mail" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Email Address</h4>
                  <a href="mailto:infodesk@dragonelectronics.mu" class="text-gray-500 hover:text-primary transition-colors">infodesk@dragonelectronics.mu</a>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <Icon name="ion:call" class="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 class="font-semibold">Telephone</h4>
                  <a href="tel:+2302061888" class="text-gray-500 hover:text-primary transition-colors">+230 206-1888</a>
                </div>
              </div>
            </div>
          </div>

          <!-- B2B Enquiries -->
          <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-4 border-b">
              <h3 class="text-lg font-semibold">B2B Enquiry</h3>
            </div>
            <div class="p-4 space-y-4">
              <!-- Industrial Laundry -->
              <!--<div>
                <h4 class="font-semibold mb-2">Industrial Laundry</h4>
                <div class="space-y-1 ml-1">
                  <div class="flex items-center gap-2">
                    <Icon name="ion:logo-whatsapp" class="w-4 h-4 text-primary flex-shrink-0" />
                    <span class="text-sm text-gray-600">John Lee:</span>
                    <a href="https://wa.me/23059193941" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline">+230 5919 3941</a>
                  </div>
                  <div class="flex items-center gap-2">
                    <Icon name="ion:logo-whatsapp" class="w-4 h-4 text-primary flex-shrink-0" />
                    <span class="text-sm text-gray-600">Jayvee Seetaram:</span>
                    <a href="https://wa.me/23059193091" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline">+230 5919 3091</a>
                  </div>
                  <div class="flex items-center gap-2">
                    <Icon name="ion:logo-whatsapp" class="w-4 h-4 text-primary flex-shrink-0" />
                    <span class="text-sm text-gray-600">Kavi Chadee:</span>
                    <a href="https://wa.me/23052548720" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline">+230 5254 8720</a>
                  </div>
                </div>
              </div>-->

              <div class="border-t pt-4">
                <!-- Digital Signage | IP TV -->
                <h4 class="font-semibold mb-2">Digital Signage | IP TV</h4>
                <div class="flex items-center gap-2 ml-1">
                  <Icon name="ion:logo-whatsapp" class="w-4 h-4 text-primary flex-shrink-0" />
                  <span class="text-sm text-gray-600">John Lee:</span>
                  <a href="https://wa.me/23059193941" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline">+230 5919 3941</a>
                </div>
              </div>

              <div class="border-t pt-4">
                <!-- Commercial Air Conditioner -->
                <h4 class="font-semibold mb-2">Commercial Air Conditioner</h4>
                <div class="flex items-center gap-2 ml-1">
                  <Icon name="ion:logo-whatsapp" class="w-4 h-4 text-primary flex-shrink-0" />
                  <span class="text-sm text-gray-600">Nirmala Dhunoo:</span>
                  <a href="https://wa.me/23052520622" target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline">+230 5252 0622</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Contact Form -->
        <div class="bg-white rounded-lg border shadow-sm lg:sticky lg:top-24">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold">Send us a Message</h3>
          </div>
          <div class="p-6">
            <form @submit.prevent="handleSubmit" class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label for="firstName" class="block text-sm font-medium mb-1">{{ $t('messages.billing.firstName') }} <span class="text-red-500">*</span></label>
                  <input 
                    id="firstName" 
                    v-model="form.firstName"
                    placeholder="John" 
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>
                <div>
                  <label for="lastName" class="block text-sm font-medium mb-1">{{ $t('messages.billing.lastName') }} <span class="text-red-500">*</span></label>
                  <input 
                    id="lastName" 
                    v-model="form.lastName"
                    placeholder="Doe" 
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label for="email" class="block text-sm font-medium mb-1">{{ $t('messages.billing.email') }} <span class="text-red-500">*</span></label>
                  <input 
                    id="email" 
                    type="email" 
                    v-model="form.email"
                    placeholder="john@example.com" 
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>
                <div>
                  <label for="phone" class="block text-sm font-medium mb-1">{{ $t('messages.billing.phone') }} <span class="text-red-500">*</span></label>
                  <input 
                    id="phone" 
                    type="tel" 
                    v-model="form.phone"
                    placeholder="+230 5xxx xxxx"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>
              </div>
              
              <div>
                <label for="subject" class="block text-sm font-medium mb-1">{{ $t('messages.form.subject') }} <span class="text-red-500">*</span></label>
                <input 
                  id="subject" 
                  v-model="form.subject"
                  placeholder="How can we help you?" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
              
              <div>
                <label for="message" class="block text-sm font-medium mb-1">{{ $t('messages.form.message') }}</label>
                <textarea 
                  id="message" 
                  v-model="form.message"
                  placeholder="Tell us more about your inquiry..." 
                  rows="5"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>

              <!-- Error Message -->
              <Transition name="scale-y" mode="out-in">
                <div v-if="submitError" class="text-sm text-red-600 p-3 bg-red-50 rounded-md">
                  {{ submitError }}
                </div>
              </Transition>

              <!-- Success Message -->
              <Transition name="scale-y" mode="out-in">
                <div v-if="submitMessage" class="text-sm text-green-600 p-3 bg-green-50 rounded-md">
                  {{ submitMessage }}
                </div>
              </Transition>
              
              <button 
                type="submit" 
                :disabled="!isFormValid || isSubmitting"
                class="w-full px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <LoadingIcon v-if="isSubmitting" size="18" color="#fff" />
                <span>{{ isSubmitting ? 'Sending...' : 'Send Message' }}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <!-- Store Hours Notice -->
      <div class="bg-primary/10 border border-primary/20 rounded-lg">
        <div class="p-6">
          <div class="flex items-center gap-3 mb-3">
            <Icon name="ion:time" class="w-6 h-6 text-primary" />
            <h3 class="text-lg font-semibold">Extended Holiday Hours</h3>
          </div>
          <p class="text-gray-500">
            During public holidays and special events, some shops may have special trading hours. 
            Please call your nearest shop to confirm opening times before visiting.
          </p>
        </div>
      </div>
    </main>
  </div>
</template>