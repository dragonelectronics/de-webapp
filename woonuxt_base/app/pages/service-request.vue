<script setup lang="ts">
// Meta tags for SEO
useHead({
  title: 'Service Request | Dragon Electronics',
  meta: [
    {
      name: 'description',
      content: 'Request service for your LG appliance. Submit a service request with our expert technicians for repairs and maintenance.'
    }
  ]
})

const { customer } = useAuth()

// Product types dropdown options
const productTypes = [
  'AIR CONDITIONER',
  'BUILT-IN DISHWASHER',
  'BUILT-IN HOB',
  'BUILT-IN MICROWAVE OVEN',
  'BUILT-IN OVEN',
  'BUILT-IN WINE CELLAR',
  'COMMERCIAL AC',
  'COMMERCIAL TV',
  'DIGITAL SIGNAGE',
  'DISHWASHER',
  'DRYER',
  'FREEZER',
  'KITCHEN HOOD',
  'LCD|LED TV',
  'MULTI SPLIT AIR CON',
  'MULTI V',
  'OTHER ITEM',
  'REFRIGERATOR',
  'WASHER DRYER',
  'WASHING MACHINE',
  'ELECTRIC/GAS COOKER',
  'TV SIGNAGE'
]

// Time slot options
const timeSlots = [
  '9:00 - 11:00',
  '11:00 - 13:00',
  '13:00 - 15:00',
  '15:00 - 16:30'
]

// Form state - auto-fill from customer if available
const form = reactive({
  firstName: customer.value?.firstName || '',
  lastName: customer.value?.lastName || '',
  email: customer.value?.email || '',
  address: '',
  phoneNumber: customer.value?.billing?.phone || '',
  alternativePhone: '',
  productType: '',
  model: '',
  serialNumber: '',
  dateOfPurchase: '',
  faultDescription: '',
  warrantyStatus: '',
  previousRepair: '',
  preferredDate: '',
  preferredTime: ''
})

// Watch for customer changes to update form
watch(() => customer.value, (newCustomer) => {
  if (newCustomer && !form.firstName) {
    form.firstName = newCustomer.firstName || ''
    form.lastName = newCustomer.lastName || ''
    form.email = newCustomer.email || ''
    form.phoneNumber = newCustomer.billing?.phone || ''
  }
})

const labelFiles = ref<File[]>([])
const mediaFiles = ref<File[]>([])
const labelFileInput = ref<HTMLInputElement | null>(null)
const mediaFileInput = ref<HTMLInputElement | null>(null)
const isSubmitting = ref(false)
const submitMessage = ref('')
const submitError = ref('')
const labelFileError = ref('')
const mediaFileError = ref('')

// Max file size: 10MB for labels, 20MB for media
const MAX_LABEL_FILE_SIZE = 10 * 1024 * 1024
const MAX_MEDIA_FILE_SIZE = 20 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
const ALLOWED_MEDIA_TYPES = [...ALLOWED_IMAGE_TYPES, 'video/mp4', 'video/webm']

// Form validation
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const isFormValid = computed(() => {
  return (
    form.firstName.trim() &&
    form.lastName.trim() &&
    emailRegex.test(form.email) &&
    form.address.trim() &&
    form.phoneNumber.trim() &&
    form.alternativePhone.trim() &&
    form.productType &&
    form.model.trim() &&
    form.serialNumber.trim() &&
    form.dateOfPurchase &&
    form.faultDescription.trim() &&
    form.warrantyStatus &&
    form.previousRepair &&
    form.preferredDate &&
    form.preferredTime &&
    (labelFiles.value.length > 0 || mediaFiles.value.length > 0) // At least one attachment
  )
})

// Get min date for date picker (tomorrow)
const minDate = computed(() => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().split('T')[0]
})

// Check if a date is a weekend
const isWeekend = (dateString: string): boolean => {
  const date = new Date(dateString)
  const day = date.getDay()
  return day === 0 || day === 6 // Sunday or Saturday
}

// Check if a date is in the past
const isPastDate = (dateString: string): boolean => {
  const date = new Date(dateString)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

// Validate preferred date (business days only, future dates)
const validateDate = (dateString: string): boolean => {
  if (!dateString) return false
  if (isPastDate(dateString)) return false
  if (isWeekend(dateString)) return false
  return true
}

// Watch for date changes and validate
watch(() => form.preferredDate, (newDate) => {
  if (newDate && !validateDate(newDate)) {
    submitError.value = 'Please select a future business day (Monday-Friday) for your appointment.'
    form.preferredDate = ''
  } else {
    if (submitError.value.includes('business day')) {
      submitError.value = ''
    }
  }
})

// File handling for label pictures
const handleLabelFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files) return

  labelFileError.value = ''
  const newFiles = Array.from(input.files)
  
  for (const file of newFiles) {
    if (file.size > MAX_LABEL_FILE_SIZE) {
      labelFileError.value = `File "${file.name}" exceeds the 10MB limit. Please select a smaller file.`
      input.value = ''
      return
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      labelFileError.value = `File "${file.name}" is not a supported format. Please upload JPEG, PNG, or PDF files only.`
      input.value = ''
      return
    }
  }

  labelFiles.value = [...labelFiles.value, ...newFiles]
  input.value = ''
}

// Drag and drop handlers for label files
const labelDragOver = ref(false)

const handleLabelDragEnter = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  labelDragOver.value = true
}

const handleLabelDragLeave = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  labelDragOver.value = false
}

const handleLabelDragOver = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
}

const handleLabelDrop = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  labelDragOver.value = false

  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  labelFileError.value = ''
  const newFiles = Array.from(files)
  
  for (const file of newFiles) {
    if (file.size > MAX_LABEL_FILE_SIZE) {
      labelFileError.value = `File "${file.name}" exceeds the 10MB limit. Please select a smaller file.`
      return
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      labelFileError.value = `File "${file.name}" is not a supported format. Please upload JPEG, PNG, or PDF files only.`
      return
    }
  }

  labelFiles.value = [...labelFiles.value, ...newFiles]
}

// File handling for media files
const handleMediaFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files) return

  mediaFileError.value = ''
  const newFiles = Array.from(input.files)
  
  for (const file of newFiles) {
    if (file.size > MAX_MEDIA_FILE_SIZE) {
      mediaFileError.value = `File "${file.name}" exceeds the 20MB limit. Please select a smaller file.`
      input.value = ''
      return
    }
    if (!ALLOWED_MEDIA_TYPES.includes(file.type)) {
      mediaFileError.value = `File "${file.name}" is not a supported format. Please upload JPEG, PNG, PDF, MP4, or WEBM files only.`
      input.value = ''
      return
    }
  }

  mediaFiles.value = [...mediaFiles.value, ...newFiles]
  input.value = ''
}

// Drag and drop handlers for media files
const mediaDragOver = ref(false)

const handleMediaDragEnter = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  mediaDragOver.value = true
}

const handleMediaDragLeave = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  mediaDragOver.value = false
}

const handleMediaDragOver = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
}

const handleMediaDrop = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  mediaDragOver.value = false

  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  mediaFileError.value = ''
  const newFiles = Array.from(files)
  
  for (const file of newFiles) {
    if (file.size > MAX_MEDIA_FILE_SIZE) {
      mediaFileError.value = `File "${file.name}" exceeds the 20MB limit. Please select a smaller file.`
      return
    }
    if (!ALLOWED_MEDIA_TYPES.includes(file.type)) {
      mediaFileError.value = `File "${file.name}" is not a supported format. Please upload JPEG, PNG, PDF, MP4, or WEBM files only.`
      return
    }
  }

  mediaFiles.value = [...mediaFiles.value, ...newFiles]
}

const removeLabelFile = (index: number) => {
  labelFiles.value = labelFiles.value.filter((_, i) => i !== index)
  labelFileError.value = ''
}

const removeMediaFile = (index: number) => {
  mediaFiles.value = mediaFiles.value.filter((_, i) => i !== index)
  mediaFileError.value = ''
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

// Convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      const result = reader.result as string
      const base64Parts = result.split(',')
      if (base64Parts.length > 1 && base64Parts[1]) {
        resolve(base64Parts[1])
      } else {
        reject(new Error('Failed to convert file to base64'))
      }
    }
    reader.onerror = error => reject(error)
  })
}

// Form submit handler
const handleSubmit = async () => {
  if (!isFormValid.value) {
    submitError.value = 'Please fill in all required fields correctly.'
    return
  }

  if (!validateDate(form.preferredDate)) {
    submitError.value = 'Please select a valid business day (Monday-Friday) for your appointment.'
    return
  }

  isSubmitting.value = true
  submitError.value = ''
  submitMessage.value = ''

  try {
    // Convert all files to base64
    const attachments = []
    
    for (const file of labelFiles.value) {
      const base64 = await fileToBase64(file)
      attachments.push({
        filename: file.name,
        content: base64,
        contentType: file.type,
        type: 'label'
      })
    }
    
    for (const file of mediaFiles.value) {
      const base64 = await fileToBase64(file)
      attachments.push({
        filename: file.name,
        content: base64,
        contentType: file.type,
        type: 'media'
      })
    }

    // Submit to API
    const response = await $fetch('/api/service-request', {
      method: 'POST',
      body: {
        ...form,
        attachments
      }
    })

    submitMessage.value = 'Thank you! Your service request has been submitted successfully. Our service team will contact you within 24-48 hours to confirm your appointment.'
    
    // Reset form
    form.firstName = customer.value?.firstName || ''
    form.lastName = customer.value?.lastName || ''
    form.email = customer.value?.email || ''
    form.address = ''
    form.phoneNumber = customer.value?.billing?.phone || ''
    form.alternativePhone = ''
    form.productType = ''
    form.model = ''
    form.serialNumber = ''
    form.dateOfPurchase = ''
    form.faultDescription = ''
    form.warrantyStatus = ''
    form.previousRepair = ''
    form.preferredDate = ''
    form.preferredTime = ''
    labelFiles.value = []
    mediaFiles.value = []
    labelFileError.value = ''
    mediaFileError.value = ''

    // Clear success message after 7 seconds
    setTimeout(() => {
      submitMessage.value = ''
    }, 7000)

    // Scroll to top to show success message
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error: any) {
    submitError.value = error?.data?.message || error?.message || 'Failed to submit service request. Please try again later.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Hero Section with Ken Burns Effect -->
    <section class="relative h-[400px] md:h-[600px] overflow-hidden mb-12">
      <!-- Background Image with Ken Burns Animation -->
      <div class="absolute inset-0 ken-burns">
        <img 
          src="/images/hero/SC_Photo.jpg" 
          alt="Appliance Service" 
          class="w-full h-full object-cover"
        />
      </div>
      
      <!-- Overlay -->
      <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30"></div>
      
      <!-- Content -->
      <div class="relative h-full flex items-center justify-center">
        <div class="container mx-auto px-4 text-center text-white">
          <!-- <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 drop-shadow-lg">
            Appliance Service Request
          </h1> -->
          <p class="text-lg md:text-xl max-w-2xl mx-auto mb-6 mt-10 drop-shadow-md">
            Need help with your appliance? Submit a service request and our expert technicians will assist you with repairs and maintenance.
          </p>
          <div class="inline-flex items-center gap-2 text-sm md:text-base bg-white/10 backdrop-blur-sm px-6 py-3 rounded-lg border border-white/20">
            <Icon name="ion:time" class="w-5 h-5 text-white" />
            <span><strong>Service Hours:</strong> Mon - Fri, 08:00 - 17:00</span>
          </div>
        </div>
      </div>
    </section>

    <main class="container mx-auto px-4 py-8">

      <!-- Success Message -->
      <Transition name="scale-y" mode="out-in">
        <div v-if="submitMessage" class="mb-6 text-sm text-green-600 p-4 bg-green-50 rounded-md border border-green-200">
          {{ submitMessage }}
        </div>
      </Transition>

      <!-- Error Message -->
      <Transition name="scale-y" mode="out-in">
        <div v-if="submitError" class="mb-6 text-sm text-red-600 p-4 bg-red-50 rounded-md border border-red-200">
          {{ submitError }}
        </div>
      </Transition>

      <!-- Service Request Form -->
      <div class="bg-white rounded-lg border shadow-sm">
        <div class="p-6 border-b">
          <h2 class="text-xl font-semibold">Service Request Form</h2>
          <p class="text-sm text-gray-500 mt-1">Please fill in all required fields marked with *</p>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-6">
          <!-- Personal Information Section -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon name="ion:person" class="w-5 h-5 text-primary" />
              Personal Information
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="firstName" class="block text-sm font-medium mb-1">First Name *</label>
                <input 
                  id="firstName" 
                  v-model="form.firstName"
                  placeholder="John" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
              
              <div>
                <label for="lastName" class="block text-sm font-medium mb-1">Last Name *</label>
                <input 
                  id="lastName" 
                  v-model="form.lastName"
                  placeholder="Doe" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label for="email" class="block text-sm font-medium mb-1">Email *</label>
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
                <label for="phoneNumber" class="block text-sm font-medium mb-1">Phone Number *</label>
                <input 
                  id="phoneNumber" 
                  type="tel" 
                  v-model="form.phoneNumber"
                  placeholder="+230 5xxx xxxx" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label for="alternativePhone" class="block text-sm font-medium mb-1">Alternative Phone Number *</label>
                <input 
                  id="alternativePhone" 
                  type="tel" 
                  v-model="form.alternativePhone"
                  placeholder="+230 5xxx xxxx" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
              
              <div>
                <label for="address" class="block text-sm font-medium mb-1">Address *</label>
                <textarea 
                  id="address" 
                  v-model="form.address"
                  placeholder="Your complete address" 
                  rows="1"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white resize-none"
                />
              </div>
            </div>
          </div>

          <!-- Product Details Section -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon name="ion:cube" class="w-5 h-5 text-primary" />
              Product Information
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="productType" class="block text-sm font-medium mb-1">Product Type *</label>
                <select 
                  id="productType" 
                  v-model="form.productType"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  <option value="" disabled>Select product type</option>
                  <option v-for="type in productTypes" :key="type" :value="type">{{ type }}</option>
                </select>
              </div>
              
              <div>
                <label for="model" class="block text-sm font-medium mb-1">Model *</label>
                <input 
                  id="model" 
                  v-model="form.model"
                  placeholder="Model number" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label for="serialNumber" class="block text-sm font-medium mb-1">Serial Number *</label>
                <input 
                  id="serialNumber" 
                  v-model="form.serialNumber"
                  placeholder="Serial number" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
              
              <div>
                <label for="dateOfPurchase" class="block text-sm font-medium mb-1">Date of Purchase *</label>
                <input 
                  id="dateOfPurchase" 
                  type="date" 
                  v-model="form.dateOfPurchase"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label class="block text-sm font-medium mb-2">Is the product under warranty? *</label>
                <div class="flex gap-4">
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      v-model="form.warrantyStatus" 
                      value="Yes"
                      required
                      class="mr-2"
                    />
                    <span>Yes</span>
                  </label>
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      v-model="form.warrantyStatus" 
                      value="No"
                      class="mr-2"
                    />
                    <span>No</span>
                  </label>
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      v-model="form.warrantyStatus" 
                      value="Not sure"
                      class="mr-2"
                    />
                    <span>Not sure</span>
                  </label>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium mb-2">Has any previous repair been done? *</label>
                <div class="flex gap-4">
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      v-model="form.previousRepair" 
                      value="Yes"
                      required
                      class="mr-2"
                    />
                    <span>Yes</span>
                  </label>
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      v-model="form.previousRepair" 
                      value="No"
                      class="mr-2"
                    />
                    <span>No</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Fault Description Section -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon name="ion:alert-circle" class="w-5 h-5 text-primary" />
              Issue Description
            </h3>
            
            <div>
              <label for="faultDescription" class="block text-sm font-medium mb-1">Fault Description *</label>
              <textarea 
                id="faultDescription" 
                v-model="form.faultDescription"
                placeholder="Please describe the issue in detail..." 
                rows="5"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              />
            </div>
          </div>

          <!-- File Attachments Section -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon name="ion:image" class="w-5 h-5 text-primary" />
              Attachments
            </h3>
            <p class="text-sm text-gray-500 mb-4">* At least one attachment is required (label picture or photo/video)</p>
            
            <!-- Label Picture Upload -->
            <div class="mb-4">
              <label class="block text-sm font-medium mb-2">Label Picture (Product Label/Sticker)</label>
              <input 
                ref="labelFileInput"
                type="file" 
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                multiple
                @change="handleLabelFileSelect"
                class="hidden"
              />
              <label
                :class="[
                  'block border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer',
                  labelDragOver 
                    ? 'border-primary bg-primary/5 scale-105' 
                    : 'border-gray-300 hover:border-primary'
                ]"
                @click="labelFileInput?.click()"
                @dragenter.prevent.stop="handleLabelDragEnter"
                @dragleave.prevent.stop="handleLabelDragLeave"
                @dragover.prevent.stop="handleLabelDragOver"
                @drop.prevent.stop="handleLabelDrop"
              >
                <Icon name="ion:cloud-upload" class="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p class="text-sm text-gray-600 mb-1">
                  {{ labelDragOver ? 'Drop files here' : 'Click to upload or drag and drop' }}
                </p>
                <p class="text-xs text-gray-500">JPEG, PNG, or PDF (Max 10MB)</p>
              </label>
              
              <!-- Label File Error Message -->
              <Transition name="scale-y" mode="out-in">
                <div v-if="labelFileError" class="mt-3 text-sm text-red-600 p-3 bg-red-50 rounded-md border border-red-200 flex items-start gap-2">
                  <Icon name="ion:alert-circle" class="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{{ labelFileError }}</span>
                </div>
              </Transition>
              
              <!-- Label Files Preview -->
              <div v-if="labelFiles.length > 0" class="mt-3 space-y-2">
                <div 
                  v-for="(file, index) in labelFiles" 
                  :key="`label-${index}`"
                  class="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                >
                  <div class="flex items-center gap-3">
                    <Icon name="ion:document" class="w-5 h-5 text-primary" />
                    <div>
                      <p class="text-sm font-medium">{{ file.name }}</p>
                      <p class="text-xs text-gray-500">{{ formatFileSize(file.size) }}</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    @click="removeLabelFile(index)"
                    class="text-red-500 hover:text-red-700"
                  >
                    <Icon name="ion:close-circle" class="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Media Upload -->
            <div>
              <label class="block text-sm font-medium mb-2">Video/Photo (Additional Photos or Videos)</label>
              <input 
                ref="mediaFileInput"
                type="file" 
                accept="image/jpeg,image/jpg,image/png,application/pdf,video/mp4,video/webm"
                multiple
                @change="handleMediaFileSelect"
                class="hidden"
              />
              <label
                :class="[
                  'block border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer',
                  mediaDragOver 
                    ? 'border-primary bg-primary/5 scale-105' 
                    : 'border-gray-300 hover:border-primary'
                ]"
                @click="mediaFileInput?.click()"
                @dragenter.prevent.stop="handleMediaDragEnter"
                @dragleave.prevent.stop="handleMediaDragLeave"
                @dragover.prevent.stop="handleMediaDragOver"
                @drop.prevent.stop="handleMediaDrop"
              >
                <Icon name="ion:videocam" class="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p class="text-sm text-gray-600 mb-1">
                  {{ mediaDragOver ? 'Drop files here' : 'Click to upload or drag and drop' }}
                </p>
                <p class="text-xs text-gray-500">JPEG, PNG, PDF, MP4, WEBM (Max 20MB each)</p>
              </label>
              
              <!-- Media File Error Message -->
              <Transition name="scale-y" mode="out-in">
                <div v-if="mediaFileError" class="mt-3 text-sm text-red-600 p-3 bg-red-50 rounded-md border border-red-200 flex items-start gap-2">
                  <Icon name="ion:alert-circle" class="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{{ mediaFileError }}</span>
                </div>
              </Transition>
              
              <!-- Media Files Preview -->
              <div v-if="mediaFiles.length > 0" class="mt-3 space-y-2">
                <div 
                  v-for="(file, index) in mediaFiles" 
                  :key="`media-${index}`"
                  class="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                >
                  <div class="flex items-center gap-3">
                    <Icon 
                      :name="file.type.startsWith('video') ? 'ion:videocam' : 'ion:image'" 
                      class="w-5 h-5 text-primary" 
                    />
                    <div>
                      <p class="text-sm font-medium">{{ file.name }}</p>
                      <p class="text-xs text-gray-500">{{ formatFileSize(file.size) }}</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    @click="removeMediaFile(index)"
                    class="text-red-500 hover:text-red-700"
                  >
                    <Icon name="ion:close-circle" class="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Appointment Scheduling Section -->
          <div class="mb-8">
            <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon name="ion:calendar" class="w-5 h-5 text-primary" />
              Preferred Appointment
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="preferredDate" class="block text-sm font-medium mb-1">Preferred Date *</label>
                <input 
                  id="preferredDate" 
                  type="date" 
                  v-model="form.preferredDate"
                  :min="minDate"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                />
                <p class="text-xs text-gray-500 mt-1">Business days only (Monday - Friday)</p>
              </div>
              
              <div>
                <label for="preferredTime" class="block text-sm font-medium mb-1">Preferred Time Slot *</label>
                <select 
                  id="preferredTime" 
                  v-model="form.preferredTime"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  <option value="" disabled>Select time slot</option>
                  <option v-for="slot in timeSlots" :key="slot" :value="slot">{{ slot }}</option>
                </select>
              </div>
            </div>

            <div class="mt-3 p-3 bg-blue-50 rounded-md">
              <p class="text-sm text-blue-800">
                <Icon name="ion:information-circle" class="inline w-4 h-4 mr-1" />
                <strong>Note:</strong> Our service team will confirm the appointment date according to availability.
              </p>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="flex justify-end">
            <button 
              type="submit" 
              :disabled="!isFormValid || isSubmitting"
              class="px-8 py-3 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg font-medium"
            >
              <LoadingIcon v-if="isSubmitting" size="20" color="#fff" />
              <span>{{ isSubmitting ? 'Submitting...' : 'Submit Service Request' }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Contact Information -->
      <div class="mt-8 bg-gray-50 border rounded-lg p-6">
        <h3 class="text-lg font-semibold mb-3">Need Immediate Assistance?</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div class="flex items-center gap-3">
            <Icon name="ion:call" class="w-5 h-5 text-primary" />
            <div>
              <span class="font-medium">Service Centre:</span>
              <a href="tel:+2302061888" class="text-primary hover:underline ml-1">+230 206-1888</a>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <Icon name="ion:logo-whatsapp" class="w-5 h-5 text-primary" />
            <div>
              <span class="font-medium">WhatsApp:</span>
              <a href="https://wa.me/23059611888" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline ml-1">+230 5961-1888</a>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Ken Burns Animation - Slow Zoom Effect */
@keyframes kenBurns {
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(1.1);
  }
}

.ken-burns {
  animation: kenBurns 20s ease-in-out infinite alternate;
}

.ken-burns img {
  transition: transform 0.3s ease;
}
</style>
