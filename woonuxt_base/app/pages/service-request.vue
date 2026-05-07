<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Service Request',
  description: 'Book a service appointment or request home collection for your appliance. Expert Dragon Electronics technicians ready to assist.',
  ogTitle: 'Book a Service Request',
  ogDescription: 'Book a service appointment or request home collection for your appliance. Expert Dragon Electronics technicians ready to assist.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/service-request` }],
});

const { customer } = useAuth()

interface UploadedAttachment {
  fileId: string
  filename: string
  contentType: string
  type: 'label' | 'media'
  size: number
}

// Booking type & step state
const bookingType = ref<'appointment' | 'collection' | null>(null)
const currentStep = ref(1)
const totalSteps = computed(() => bookingType.value === 'appointment' ? 2 : 3)

const stepLabels = computed(() =>
  bookingType.value === 'appointment'
    ? ['Contact Details', 'Product Info']
    : ['Contact Details', 'Product Info', 'Issue & Attachments']
)

const stepTitles = computed(() =>
  bookingType.value === 'appointment'
    ? ['Contact Details', 'Product Information']
    : ['Contact Details', 'Product Information', 'Issue Description']
)

const stepIcons = computed(() =>
  bookingType.value === 'appointment'
    ? ['ion:person', 'ion:cube']
    : ['ion:person', 'ion:cube', 'ion:alert-circle']
)

// All product types
const allProductTypes = [
  'Air Conditioner',
  'Audio',
  'Built-In Appliance',
  'Dehumidifier',
  'Dishwasher',
  'Fan',
  'Free Standing Cooker',
  'Kitchen Hood',
  'Microwave Oven',
  'Refrigerator & Freezer',
  'Small Appliance',
  'Steam Clothing Care',
  'TV',
  'Vacuum Cleaner',
  'Washer & Dryer',
  'Other'
]

// Portable/small appliances excluded from home collection
const excludedFromCollection = ['Audio', 'Fan', 'Microwave Oven', 'Small Appliance', 'Vacuum Cleaner', 'Dehumidifier']

const availableProductTypes = computed(() => {
  if (bookingType.value === 'collection') {
    return allProductTypes.filter(t => !excludedFromCollection.includes(t))
  }
  return allProductTypes
})

// Form state - auto-fill from customer if logged in
const form = reactive({
  firstName: customer.value?.firstName || '',
  lastName: customer.value?.lastName || '',
  email: customer.value?.email || '',
  address: '',
  locationPin: '',
  phoneNumber: customer.value?.billing?.phone || '',
  alternativePhone: '',
  productType: '',
  productTypeOther: '',
  model: '',
  serialNumber: '',
  dateOfPurchase: '',
  faultDescription: '',
  errorCode: ''
})

watch(() => customer.value, (newCustomer) => {
  if (newCustomer && !form.firstName) {
    form.firstName = newCustomer.firstName || ''
    form.lastName = newCustomer.lastName || ''
    form.email = newCustomer.email || ''
    form.phoneNumber = newCustomer.billing?.phone || ''
  }
})

watch(() => form.productType, (newVal) => {
  if (newVal !== 'Other') form.productTypeOther = ''
})

// File state
const labelFiles = ref<File[]>([])
const mediaFiles = ref<File[]>([])
const labelFileInput = ref<HTMLInputElement | null>(null)
const mediaFileInput = ref<HTMLInputElement | null>(null)
const isSubmitting = ref(false)
const isUploadingFiles = ref(false)
const useLegacySubmitUpload = ref(false)
const uploadSessionId = ref('')
const uploadedLabelAttachments = ref<UploadedAttachment[]>([])
const uploadedMediaAttachments = ref<UploadedAttachment[]>([])
const submitMessage = ref('')
const submitError = ref('')
const labelFileError = ref('')
const mediaFileError = ref('')
const labelDragOver = ref(false)
const mediaDragOver = ref(false)

const MAX_LABEL_FILE_SIZE = 10 * 1024 * 1024
const MAX_MEDIA_FILE_SIZE = 20 * 1024 * 1024
const MAX_LABEL_FILES = 3
const MAX_MEDIA_FILES = 5
const MAX_TOTAL_ATTACHMENT_SIZE = 30 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
const ALLOWED_MEDIA_TYPES = [...ALLOWED_IMAGE_TYPES, 'video/mp4', 'video/webm']

// Per-step validation
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

const isStep1Valid = computed(() => {
  const base = !!(form.firstName.trim() && form.lastName.trim() && emailRegex.test(form.email) && form.phoneNumber.trim())
  return bookingType.value === 'collection' ? base && !!form.address.trim() : base
})

const isStep2Valid = computed(() => {
  const productTypeValid = !!(form.productType && (form.productType !== 'Other' || form.productTypeOther.trim()))
  return productTypeValid && !!form.model.trim()
})

const totalAttachmentSize = computed(() =>
  [...labelFiles.value, ...mediaFiles.value].reduce((sum, f) => sum + f.size, 0)
)

const isStep3Valid = computed(() =>
  !!(form.faultDescription.trim() &&
    (hasAnyUploadedAttachment.value || (useLegacySubmitUpload.value && (labelFiles.value.length > 0 || mediaFiles.value.length > 0))) &&
    totalAttachmentSize.value <= MAX_TOTAL_ATTACHMENT_SIZE)
)

const isFormValid = computed(() => {
  if (bookingType.value === 'appointment') return isStep1Valid.value && isStep2Valid.value
  return isStep1Valid.value && isStep2Valid.value && isStep3Valid.value
})

const hasAnyUploadedAttachment = computed(() =>
  uploadedLabelAttachments.value.length > 0 || uploadedMediaAttachments.value.length > 0
)

const getFileUploadStatus = (type: 'label' | 'media', index: number): 'uploaded' | 'uploading' | 'pending' => {
  const uploaded = type === 'label' ? uploadedLabelAttachments.value[index] : uploadedMediaAttachments.value[index]
  if (uploaded) return 'uploaded'
  if (useLegacySubmitUpload.value) return 'pending'
  if (isUploadingFiles.value) return 'uploading'
  return 'pending'
}

const getFileUploadStatusLabel = (type: 'label' | 'media', index: number): string => {
  const status = getFileUploadStatus(type, index)
  if (status === 'uploaded') return 'Uploaded'
  if (status === 'uploading') return 'Uploading...'
  return ''
}

const getFileUploadStatusClass = (type: 'label' | 'media', index: number): string => {
  const status = getFileUploadStatus(type, index)
  if (status === 'uploaded') return 'text-green-600'
  if (status === 'uploading') return 'text-blue-600'
  return 'text-gray-500'
}

const canGoNext = computed(() => {
  if (currentStep.value === 1) return isStep1Valid.value
  if (currentStep.value === 2) return isStep2Valid.value
  return false
})

// Slide direction for step transitions
const stepDirection = ref<'forward' | 'backward'>('forward')

// Booking section ref for smooth scroll
const bookingSection = ref<HTMLElement | null>(null)

const scrollToBookingSection = () => {
  nextTick(() => {
    bookingSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

const selectBookingType = (type: 'appointment' | 'collection') => {
  bookingType.value = type
  currentStep.value = 1
  form.productType = ''
  form.productTypeOther = ''
  scrollToBookingSection()
}

const resetBookingType = () => {
  bookingType.value = null
  currentStep.value = 1
  form.productType = ''
  form.productTypeOther = ''
  labelFiles.value = []
  mediaFiles.value = []
  uploadedLabelAttachments.value = []
  uploadedMediaAttachments.value = []
  useLegacySubmitUpload.value = false
  uploadSessionId.value = ''
  isUploadingFiles.value = false
  submitMessage.value = ''
  submitError.value = ''
  scrollToBookingSection()
}

const nextStep = () => {
  if (currentStep.value < totalSteps.value && canGoNext.value) {
    stepDirection.value = 'forward'
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    stepDirection.value = 'backward'
    currentStep.value--
  }
}

// File handlers - label files
const handleLabelFileSelect = async (event: Event) => {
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
  if (labelFiles.value.length + newFiles.length > MAX_LABEL_FILES) {
    labelFileError.value = `You can add a maximum of ${MAX_LABEL_FILES} label files.`
    input.value = ''
    return
  }
  const newLabelTotal = totalAttachmentSize.value + newFiles.reduce((sum, f) => sum + f.size, 0)
  if (newLabelTotal > MAX_TOTAL_ATTACHMENT_SIZE) {
    labelFileError.value = `Adding these files would exceed the 30MB total limit (current: ${formatFileSize(totalAttachmentSize.value)}).`
    input.value = ''
    return
  }
  const previousCount = labelFiles.value.length
  labelFiles.value = [...labelFiles.value, ...newFiles]
  input.value = ''
  try {
    await uploadFilesToSession(newFiles, 'label')
  } catch (error: any) {
    labelFiles.value = labelFiles.value.slice(0, previousCount)
    labelFileError.value = error?.data?.message || error?.message || 'Failed to upload selected files. Please try again.'
  }
}

const handleLabelDragEnter = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); labelDragOver.value = true }
const handleLabelDragLeave = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); labelDragOver.value = false }
const handleLabelDragOver = (e: DragEvent) => { e.preventDefault(); e.stopPropagation() }
const handleLabelDrop = async (e: DragEvent) => {
  e.preventDefault(); e.stopPropagation(); labelDragOver.value = false
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return
  labelFileError.value = ''
  const newFiles = Array.from(files)
  for (const file of newFiles) {
    if (file.size > MAX_LABEL_FILE_SIZE) { labelFileError.value = `File "${file.name}" exceeds the 10MB limit.`; return }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { labelFileError.value = `File "${file.name}" is not a supported format.`; return }
  }
  if (labelFiles.value.length + newFiles.length > MAX_LABEL_FILES) {
    labelFileError.value = `You can add a maximum of ${MAX_LABEL_FILES} label files.`; return
  }
  const newLabelDropTotal = totalAttachmentSize.value + newFiles.reduce((sum, f) => sum + f.size, 0)
  if (newLabelDropTotal > MAX_TOTAL_ATTACHMENT_SIZE) {
    labelFileError.value = `Adding these files would exceed the 30MB total limit (current: ${formatFileSize(totalAttachmentSize.value)}).`; return
  }
  const previousCount = labelFiles.value.length
  labelFiles.value = [...labelFiles.value, ...newFiles]
  try {
    await uploadFilesToSession(newFiles, 'label')
  } catch (error: any) {
    labelFiles.value = labelFiles.value.slice(0, previousCount)
    labelFileError.value = error?.data?.message || error?.message || 'Failed to upload selected files. Please try again.'
  }
}

// File handlers - media files
const handleMediaFileSelect = async (event: Event) => {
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
  if (mediaFiles.value.length + newFiles.length > MAX_MEDIA_FILES) {
    mediaFileError.value = `You can add a maximum of ${MAX_MEDIA_FILES} media files.`
    input.value = ''
    return
  }
  const newMediaTotal = totalAttachmentSize.value + newFiles.reduce((sum, f) => sum + f.size, 0)
  if (newMediaTotal > MAX_TOTAL_ATTACHMENT_SIZE) {
    mediaFileError.value = `Adding these files would exceed the 30MB total limit (current: ${formatFileSize(totalAttachmentSize.value)}).`
    input.value = ''
    return
  }
  const previousCount = mediaFiles.value.length
  mediaFiles.value = [...mediaFiles.value, ...newFiles]
  input.value = ''
  try {
    await uploadFilesToSession(newFiles, 'media')
  } catch (error: any) {
    mediaFiles.value = mediaFiles.value.slice(0, previousCount)
    mediaFileError.value = error?.data?.message || error?.message || 'Failed to upload selected files. Please try again.'
  }
}

const handleMediaDragEnter = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); mediaDragOver.value = true }
const handleMediaDragLeave = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); mediaDragOver.value = false }
const handleMediaDragOver = (e: DragEvent) => { e.preventDefault(); e.stopPropagation() }
const handleMediaDrop = async (e: DragEvent) => {
  e.preventDefault(); e.stopPropagation(); mediaDragOver.value = false
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return
  mediaFileError.value = ''
  const newFiles = Array.from(files)
  for (const file of newFiles) {
    if (file.size > MAX_MEDIA_FILE_SIZE) { mediaFileError.value = `File "${file.name}" exceeds the 20MB limit.`; return }
    if (!ALLOWED_MEDIA_TYPES.includes(file.type)) { mediaFileError.value = `File "${file.name}" is not a supported format.`; return }
  }
  if (mediaFiles.value.length + newFiles.length > MAX_MEDIA_FILES) {
    mediaFileError.value = `You can add a maximum of ${MAX_MEDIA_FILES} media files.`; return
  }
  const newMediaDropTotal = totalAttachmentSize.value + newFiles.reduce((sum, f) => sum + f.size, 0)
  if (newMediaDropTotal > MAX_TOTAL_ATTACHMENT_SIZE) {
    mediaFileError.value = `Adding these files would exceed the 30MB total limit (current: ${formatFileSize(totalAttachmentSize.value)}).`; return
  }
  const previousCount = mediaFiles.value.length
  mediaFiles.value = [...mediaFiles.value, ...newFiles]
  try {
    await uploadFilesToSession(newFiles, 'media')
  } catch (error: any) {
    mediaFiles.value = mediaFiles.value.slice(0, previousCount)
    mediaFileError.value = error?.data?.message || error?.message || 'Failed to upload selected files. Please try again.'
  }
}
const removeLabelFile = async (index: number) => {
  const file = labelFiles.value[index]
  const uploaded = uploadedLabelAttachments.value[index]
  if (!file) return
  if (!uploaded || useLegacySubmitUpload.value) {
    labelFiles.value = labelFiles.value.filter((_, i) => i !== index)
    labelFileError.value = ''
    return
  }

  try {
    if (uploadSessionId.value && uploaded.fileId) {
      await $fetch('/api/service-request-upload/remove', {
        method: 'POST',
        body: {
          uploadSessionId: uploadSessionId.value,
          fileId: uploaded.fileId
        }
      })
    }
    labelFiles.value = labelFiles.value.filter((_, i) => i !== index)
    uploadedLabelAttachments.value = uploadedLabelAttachments.value.filter((_, i) => i !== index)
    labelFileError.value = ''
  } catch (error: any) {
    labelFileError.value = error?.data?.message || error?.message || 'Could not remove this file right now. Please try again.'
  }
}

const removeMediaFile = async (index: number) => {
  const file = mediaFiles.value[index]
  const uploaded = uploadedMediaAttachments.value[index]
  if (!file) return
  if (!uploaded || useLegacySubmitUpload.value) {
    mediaFiles.value = mediaFiles.value.filter((_, i) => i !== index)
    mediaFileError.value = ''
    return
  }

  try {
    if (uploadSessionId.value && uploaded.fileId) {
      await $fetch('/api/service-request-upload/remove', {
        method: 'POST',
        body: {
          uploadSessionId: uploadSessionId.value,
          fileId: uploaded.fileId
        }
      })
    }
    mediaFiles.value = mediaFiles.value.filter((_, i) => i !== index)
    uploadedMediaAttachments.value = uploadedMediaAttachments.value.filter((_, i) => i !== index)
    mediaFileError.value = ''
  } catch (error: any) {
    mediaFileError.value = error?.data?.message || error?.message || 'Could not remove this file right now. Please try again.'
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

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

const fetchWithTimeout = async <T>(url: string, options: any, timeoutMs = 120000): Promise<T> => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await $fetch<T>(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

const ensureUploadSession = async (): Promise<string> => {
  if (uploadSessionId.value) return uploadSessionId.value

  const response = await fetchWithTimeout<{ success: boolean; uploadSessionId: string }>(
    '/api/service-request-upload/init',
    { method: 'POST' }
  )
  uploadSessionId.value = response.uploadSessionId
  return uploadSessionId.value
}

const uploadFilesToSession = async (files: File[], type: 'label' | 'media') => {
  if (!files.length || useLegacySubmitUpload.value) return

  isUploadingFiles.value = true

  const uploadedInBatch: UploadedAttachment[] = []
  try {
    const sessionId = await ensureUploadSession()

    for (const file of files) {
      const base64Content = await fileToBase64(file)
      const uploadPayload = {
        method: 'POST',
        body: {
          uploadSessionId: sessionId,
          type,
          filename: file.name,
          contentType: file.type,
          content: base64Content
        }
      }
      let response: { success: boolean; file: UploadedAttachment }
      try {
        response = await fetchWithTimeout<{ success: boolean; file: UploadedAttachment }>(
          '/api/service-request-upload/file',
          uploadPayload,
          120000
        )
      } catch {
        response = await fetchWithTimeout<{ success: boolean; file: UploadedAttachment }>(
          '/api/service-request-upload/file',
          uploadPayload,
          120000
        )
      }

      if (type === 'label') {
        uploadedLabelAttachments.value = [...uploadedLabelAttachments.value, response.file]
      } else {
        uploadedMediaAttachments.value = [...uploadedMediaAttachments.value, response.file]
      }
      uploadedInBatch.push(response.file)

    }
  } catch (error) {
    for (const uploaded of uploadedInBatch) {
      try {
        await $fetch('/api/service-request-upload/remove', {
          method: 'POST',
          body: {
            uploadSessionId: uploadSessionId.value,
            fileId: uploaded.fileId
          }
        })
      } catch {
        // Ignore cleanup failure and rely on session expiry fallback.
      }
    }
    if (uploadedInBatch.length > 0) {
      if (type === 'label') {
        uploadedLabelAttachments.value = uploadedLabelAttachments.value.slice(0, uploadedLabelAttachments.value.length - uploadedInBatch.length)
      } else {
        uploadedMediaAttachments.value = uploadedMediaAttachments.value.slice(0, uploadedMediaAttachments.value.length - uploadedInBatch.length)
      }
    }
    useLegacySubmitUpload.value = true
    console.warn('Service request live upload unavailable. Falling back to submit-time upload.')
    uploadSessionId.value = ''
    uploadedLabelAttachments.value = []
    uploadedMediaAttachments.value = []
    submitError.value = 'File upload is taking longer than expected. You can continue and submit the form.'
  } finally {
    isUploadingFiles.value = false
  }
}

const handleSubmit = async () => {
  if (!isFormValid.value) {
    submitError.value = 'Please fill in all required fields correctly.'
    return
  }

  if (bookingType.value === 'collection' && !hasAnyUploadedAttachment.value && !useLegacySubmitUpload.value) {
    submitError.value = 'Please upload at least one attachment before submitting.'
    return
  }

  isSubmitting.value = true
  submitError.value = ''
  submitMessage.value = ''

  try {
    const productTypeDisplay = form.productType === 'Other' ? form.productTypeOther.trim() : form.productType
    const attachments = []
    if (bookingType.value === 'collection' && useLegacySubmitUpload.value) {
      for (const file of labelFiles.value) {
        const content = await fileToBase64(file)
        attachments.push({ filename: file.name, contentType: file.type, content, type: 'label' as const })
      }
      for (const file of mediaFiles.value) {
        const content = await fileToBase64(file)
        attachments.push({ filename: file.name, contentType: file.type, content, type: 'media' as const })
      }
    }

    await $fetch('/api/service-request', {
      method: 'POST',
      body: {
        ...form,
        productType: productTypeDisplay,
        requestType: bookingType.value,
        uploadSessionId: bookingType.value === 'collection' && !useLegacySubmitUpload.value ? uploadSessionId.value : undefined,
        attachments: bookingType.value === 'collection' && useLegacySubmitUpload.value ? attachments : undefined
      }
    })

    submitMessage.value = bookingType.value === 'appointment'
      ? 'Thank you for contacting Dragon Electronics Service Centre.  Your request for Carry-in Service has been submitted. One of our representatives will get in touch with you at the earliest convenience.'
      : 'Thank you for contacting Dragon Electronics Service Centre.  Your request for In-Home Service has been submitted. One of our representatives will get in touch with you at the earliest convenience.'

    // Reset form
    form.firstName = customer.value?.firstName || ''
    form.lastName = customer.value?.lastName || ''
    form.email = customer.value?.email || ''
    form.address = ''
    form.locationPin = ''
    form.phoneNumber = customer.value?.billing?.phone || ''
    form.alternativePhone = ''
    form.productType = ''
    form.productTypeOther = ''
    form.model = ''
    form.serialNumber = ''
    form.dateOfPurchase = ''
    form.faultDescription = ''
    form.errorCode = ''
    labelFiles.value = []
    mediaFiles.value = []
    uploadedLabelAttachments.value = []
    uploadedMediaAttachments.value = []
    useLegacySubmitUpload.value = false
    uploadSessionId.value = ''
    labelFileError.value = ''
    mediaFileError.value = ''
    bookingType.value = null
    currentStep.value = 1

    setTimeout(() => { submitMessage.value = '' }, 10000)
    scrollToBookingSection()
  } catch (error: any) {
    if (error?.statusCode === 429 || error?.data?.statusCode === 429) {
      submitError.value = 'Too many attempts in a short time. Please wait around 15 minutes before trying again.'
    } else {
      submitError.value = error?.data?.message || error?.message || 'Failed to submit service request. Please try again later.'
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Hero Section -->
    <section class="relative h-[480px] md:h-[560px] overflow-hidden">
      <div class="absolute inset-0 ken-burns">
        <img
          src="/images/hero/SC_Photo.jpg"
          alt="Appliance Service"
          class="w-full h-full object-cover"
        />
      </div>
      <div class="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/30"></div>

      <div class="relative h-full flex items-center justify-center">
        <div class="container mx-auto px-4 text-center text-white">
          <p class="text-xs md:text-sm uppercase tracking-widest text-white/70 mb-3">Dragon Electronics Service Centre</p>
          <h1 class="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg leading-tight">
            Expert Appliance Support,<br class="hidden sm:block" /> Your Way
          </h1>
          <p class="text-sm md:text-lg max-w-xl mx-auto mb-8 text-white/90 drop-shadow-md">
            Bring your appliances to us or let our team come to you. Choose the service that suits you best.
          </p>

          <div class="inline-flex items-center gap-2 text-xs md:text-sm bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
            <Icon name="ion:time" class="w-4 h-4 text-white" />
            <span><strong>Service Hours:</strong> Mon - Fri, 08:00 - 17:00</span>
          </div>
        </div>
      </div>
    </section>

    <main class="container mx-auto px-4 py-10">

      <!-- Booking Section -->
      <div ref="bookingSection" class="scroll-mt-6">
        <Transition name="fade" mode="out-in">

          <!-- Booking Type Cards -->
          <div v-if="!bookingType" key="cards">
            <div class="text-center mb-8">
              <h2 class="text-2xl md:text-3xl font-bold mb-2">How would you like to proceed?</h2>
              <p class="text-gray-500 text-sm md:text-base">Select the service type that best suits your needs</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">

              <!-- Carry-In Service Card -->
              <button
                @click="selectBookingType('appointment')"
                class="group text-left p-6 md:p-8 border-2 border-gray-200 rounded-xl hover:border-primary hover:shadow-lg transition-all duration-200 bg-white"
              >
                <div class="flex items-start gap-4">
                  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Icon name="ion:storefront" class="w-6 h-6 text-primary" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-base md:text-lg font-bold mb-1 group-hover:text-primary transition-colors">Carry-In Service</h3>
                    <p class="text-sm text-gray-500">Bring your appliances directly to our service centre for fast, expert repairs.</p>
                  </div>
                </div>
                <div class="mt-5 flex items-center gap-2 text-primary font-medium text-sm">
                  <span>Book Carry-In</span>
                  <Icon name="ion:arrow-forward" class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              <!-- In-home Service Card -->
              <button
                @click="selectBookingType('collection')"
                class="group text-left p-6 md:p-8 border-2 border-gray-200 rounded-xl hover:border-primary hover:shadow-lg transition-all duration-200 bg-white"
              >
                <div class="flex items-start gap-4">
                  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Icon name="ion:home" class="w-6 h-6 text-primary" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-base md:text-lg font-bold mb-1 group-hover:text-primary transition-colors">In-home Service</h3>
                    <p class="text-sm text-gray-500">Our team comes to you. Ideal for large or non-portable appliances at your home.</p>
                  </div>
                </div>
                <div class="mt-5 flex items-center gap-2 text-primary font-medium text-sm">
                  <span>Request In-home Service</span>
                  <Icon name="ion:arrow-forward" class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

            </div>
          </div>

          <!-- Multi-Step Form -->
          <div v-else key="form" class="max-w-3xl mx-auto">

            <!-- Booking Type Badge + Change Link -->
            <div class="flex items-center justify-between mb-6">
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-primary/10 text-primary">
                <Icon :name="bookingType === 'appointment' ? 'ion:storefront' : 'ion:home'" class="w-4 h-4" />
                {{ bookingType === 'appointment' ? 'Carry-In Service' : 'In-home Service' }}
              </span>
              <button
                @click="resetBookingType"
                class="text-sm text-gray-500 hover:text-primary transition-colors flex items-center gap-1"
              >
                <Icon name="ion:arrow-back" class="w-4 h-4" />
                Change
              </button>
            </div>

            <!-- Step Indicator -->
            <div class="flex items-center mb-8">
              <template v-for="step in totalSteps" :key="step">
                <div class="flex items-center gap-2">
                  <div
                    :class="[
                      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200 flex-shrink-0',
                      currentStep > step
                        ? 'bg-primary text-white'
                        : currentStep === step
                          ? 'bg-primary text-white ring-4 ring-primary/20'
                          : 'bg-gray-100 text-gray-400'
                    ]"
                  >
                    <Icon v-if="currentStep > step" name="ion:checkmark" class="w-4 h-4" />
                    <span v-else>{{ step }}</span>
                  </div>
                  <span
                    :class="[
                      'text-xs sm:text-sm hidden sm:block whitespace-nowrap',
                      currentStep === step ? 'font-medium text-gray-800' : 'text-gray-400'
                    ]"
                  >
                    {{ stepLabels[step - 1] }}
                  </span>
                </div>
                <div
                  v-if="step < totalSteps"
                  class="flex-1 h-px mx-2 sm:mx-3 transition-colors duration-200"
                  :class="currentStep > step ? 'bg-primary' : 'bg-gray-200'"
                />
              </template>
            </div>

            <!-- Form Card -->
            <div class="bg-white rounded-xl border shadow-sm overflow-hidden">

              <!-- Card Header -->
              <div class="p-5 border-b bg-gray-50 flex items-center gap-3">
                <Icon
                  :name="(stepIcons[currentStep - 1] as string)"
                  class="w-5 h-5 text-primary flex-shrink-0"
                />
                <div>
                  <h2 class="text-base font-semibold">
                    {{ stepTitles[currentStep - 1] }}
                  </h2>
                  <p class="text-xs text-gray-500 mt-0.5">Step {{ currentStep }} of {{ totalSteps }} — Required fields marked *</p>
                </div>
              </div>

              <form @submit.prevent="handleSubmit" class="p-5 md:p-6">

                <div class="overflow-hidden">
                  <Transition :name="stepDirection === 'forward' ? 'slide-forward' : 'slide-backward'" mode="out-in">

                <!-- STEP 1: Contact Details -->
                <div v-if="currentStep === 1" key="step-1">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="firstName" class="block text-sm font-medium mb-1">{{ $t('messages.billing.firstName') }} *</label>
                      <input
                        id="firstName"
                        v-model="form.firstName"
                        placeholder="John"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      />
                    </div>
                    <div>
                      <label for="lastName" class="block text-sm font-medium mb-1">{{ $t('messages.billing.lastName') }} *</label>
                      <input
                        id="lastName"
                        v-model="form.lastName"
                        placeholder="Doe"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      />
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label for="email" class="block text-sm font-medium mb-1">{{ $t('messages.billing.email') }} *</label>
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
                      <label for="phoneNumber" class="block text-sm font-medium mb-1">{{ $t('messages.form.mobileNumber') }} *</label>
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

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label for="alternativePhone" class="block text-sm font-medium mb-1">{{ $t('messages.form.homePhone') }}</label>
                      <input
                        id="alternativePhone"
                        type="tel"
                        v-model="form.alternativePhone"
                        placeholder="+230 5xxx xxxx"
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      />
                    </div>
                    <div v-if="bookingType === 'collection'">
                      <label for="address" class="block text-sm font-medium mb-1">{{ $t('messages.form.address') }} *</label>
                      <textarea
                        id="address"
                        v-model="form.address"
                        placeholder="Your complete address"
                        rows="1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white resize-none"
                      />
                    </div>
                    <div v-if="bookingType === 'collection'" class="sm:col-span-2">
                      <LocationPin v-model="form.locationPin" />
                    </div>
                  </div>
                </div>

                <!-- STEP 2: Product Info -->
                <div v-else-if="currentStep === 2" key="step-2">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="productType" class="block text-sm font-medium mb-1">{{ $t('messages.form.productType') }} *</label>
                      <select
                        id="productType"
                        v-model="form.productType"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      >
                        <option value="" disabled>Select product type</option>
                        <option v-for="type in availableProductTypes" :key="type" :value="type">{{ type }}</option>
                      </select>
                    </div>
                    <div>
                      <label for="model" class="block text-sm font-medium mb-1">{{ $t('messages.form.model') }} *</label>
                      <input
                        id="model"
                        v-model="form.model"
                        placeholder="Model number"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      />
                    </div>
                  </div>

                  <div v-if="form.productType === 'Other'" class="mt-4">
                    <label for="productTypeOther" class="block text-sm font-medium mb-1">{{ $t('messages.form.specifyProductType') }} *</label>
                    <input
                      id="productTypeOther"
                      v-model="form.productTypeOther"
                      placeholder="Enter product type"
                      :required="form.productType === 'Other'"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label for="serialNumber" class="block text-sm font-medium mb-1">{{ $t('messages.form.serialNumber') }}</label>
                      <input
                        id="serialNumber"
                        v-model="form.serialNumber"
                        placeholder="Serial number or invoice number"
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      />
                    </div>
                    <div>
                      <label for="dateOfPurchase" class="block text-sm font-medium mb-1">{{ $t('messages.form.dateOfPurchase') }}</label>
                      <input
                        id="dateOfPurchase"
                        type="date"
                        v-model="form.dateOfPurchase"
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                      />
                    </div>
                  </div>

                  <!-- Note for carry-in (step 2 is the last step) -->
                  <div v-if="bookingType === 'appointment'" class="mt-5 p-3 bg-blue-50 rounded-md">
                    <p class="text-sm text-blue-800">
                      <Icon name="ion:information-circle" class="inline w-4 h-4 mr-1" />
                      <strong>Note:</strong> Our team will contact you to schedule an appointment subject to availability.
                    </p>
                  </div>
                </div>

                <!-- STEP 3: Issue & Attachments -->
                <div v-else-if="currentStep === 3" key="step-3">
                  <div class="mb-5">
                    <label for="faultDescription" class="block text-sm font-medium mb-1">{{ $t('messages.form.faultDescription') }} *</label>
                    <textarea
                      id="faultDescription"
                      v-model="form.faultDescription"
                      placeholder="Please describe the issue in detail..."
                      rows="5"
                      required
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                    />
                  </div>

                  <div class="mb-6">
                    <label for="errorCode" class="block text-sm font-medium mb-1">{{ $t('messages.form.errorCode') }}</label>
                    <input
                      id="errorCode"
                      v-model="form.errorCode"
                      placeholder="e.g. DE, IE, OE, HE, C0, CH05, CH10, CH38"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                    />
                  </div>

                  <!-- Attachments -->
                  <div class="mb-1 flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <Icon name="ion:image" class="w-4 h-4 text-primary" />
                      <span class="text-sm font-semibold text-gray-700">Attachments</span>
                    </div>
                    <span :class="['text-xs font-medium tabular-nums', totalAttachmentSize > MAX_TOTAL_ATTACHMENT_SIZE * 0.9 ? 'text-amber-500' : 'text-gray-400']">
                      {{ formatFileSize(totalAttachmentSize) }} / 30 MB
                    </span>
                  </div>
                  <p class="text-xs text-gray-500 mb-4">* At least one attachment is required (label picture or photo/video)</p>

                  <!-- Label Picture Upload -->
                  <div class="mb-4">
                    <div class="flex items-center justify-between mb-2">
                      <label class="text-sm font-medium">Label Picture (Product Label/Sticker)</label>
                      <span class="text-xs text-gray-400">{{ labelFiles.length }}/{{ MAX_LABEL_FILES }} files</span>
                    </div>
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
                        'block border-2 border-dashed rounded-lg p-5 text-center transition-all cursor-pointer',
                        labelDragOver ? 'border-primary bg-primary/5 scale-105' : 'border-gray-300 hover:border-primary'
                      ]"
                      @click="labelFileInput?.click()"
                      @dragenter.prevent.stop="handleLabelDragEnter"
                      @dragleave.prevent.stop="handleLabelDragLeave"
                      @dragover.prevent.stop="handleLabelDragOver"
                      @drop.prevent.stop="handleLabelDrop"
                    >
                      <Icon name="ion:cloud-upload" class="w-7 h-7 text-gray-400 mx-auto mb-1" />
                      <p class="text-sm text-gray-600 mb-0.5">
                        {{ labelDragOver ? 'Drop files here' : 'Click to upload or drag and drop' }}
                      </p>
                      <p class="text-xs text-gray-500">JPEG, PNG, PDF · Max {{ MAX_LABEL_FILES }} files · 10MB each</p>
                    </label>

                    <Transition name="scale-y" mode="out-in">
                      <div v-if="labelFileError" class="mt-2 text-sm text-red-600 p-3 bg-red-50 rounded-md border border-red-200 flex items-start gap-2">
                        <Icon name="ion:alert-circle" class="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{{ labelFileError }}</span>
                      </div>
                    </Transition>

                    <div v-if="labelFiles.length > 0" class="mt-2 space-y-2">
                      <div
                        v-for="(file, index) in labelFiles"
                        :key="`label-${index}`"
                        class="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                      >
                        <div class="flex items-center gap-3">
                          <Icon name="ion:document" class="w-5 h-5 text-primary" />
                          <div>
                            <p class="text-sm font-medium">{{ file.name }}</p>
                            <div class="flex items-center gap-2 text-xs">
                              <span class="text-gray-500">{{ formatFileSize(file.size) }}</span>
                              <span
                                v-if="getFileUploadStatus('label', index) === 'uploaded' || getFileUploadStatus('label', index) === 'uploading'"
                                :class="getFileUploadStatusClass('label', index)"
                                class="inline-flex items-center gap-1 font-medium"
                              >
                                <Icon
                                  v-if="getFileUploadStatus('label', index) === 'uploaded'"
                                  name="ion:checkmark-circle"
                                  class="w-3.5 h-3.5"
                                />
                                <LoadingIcon
                                  v-else-if="getFileUploadStatus('label', index) === 'uploading'"
                                  size="12"
                                  color="#2563eb"
                                />
                                <span>{{ getFileUploadStatusLabel('label', index) }}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <button type="button" @click="removeLabelFile(index)" class="text-red-500 hover:text-red-700">
                          <Icon name="ion:close-circle" class="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Media Upload -->
                  <div class="mb-6">
                    <div class="flex items-center justify-between mb-2">
                      <label class="text-sm font-medium">Video/Photo (Additional Photos or Videos)</label>
                      <span class="text-xs text-gray-400">{{ mediaFiles.length }}/{{ MAX_MEDIA_FILES }} files</span>
                    </div>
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
                        'block border-2 border-dashed rounded-lg p-5 text-center transition-all cursor-pointer',
                        mediaDragOver ? 'border-primary bg-primary/5 scale-105' : 'border-gray-300 hover:border-primary'
                      ]"
                      @click="mediaFileInput?.click()"
                      @dragenter.prevent.stop="handleMediaDragEnter"
                      @dragleave.prevent.stop="handleMediaDragLeave"
                      @dragover.prevent.stop="handleMediaDragOver"
                      @drop.prevent.stop="handleMediaDrop"
                    >
                      <Icon name="ion:videocam" class="w-7 h-7 text-gray-400 mx-auto mb-1" />
                      <p class="text-sm text-gray-600 mb-0.5">
                        {{ mediaDragOver ? 'Drop files here' : 'Click to upload or drag and drop' }}
                      </p>
                      <p class="text-xs text-gray-500">JPEG, PNG, PDF, MP4, WEBM · Max {{ MAX_MEDIA_FILES }} files · 20MB each</p>
                    </label>

                    <Transition name="scale-y" mode="out-in">
                      <div v-if="mediaFileError" class="mt-2 text-sm text-red-600 p-3 bg-red-50 rounded-md border border-red-200 flex items-start gap-2">
                        <Icon name="ion:alert-circle" class="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{{ mediaFileError }}</span>
                      </div>
                    </Transition>

                    <div v-if="mediaFiles.length > 0" class="mt-2 space-y-2">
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
                            <div class="flex items-center gap-2 text-xs">
                              <span class="text-gray-500">{{ formatFileSize(file.size) }}</span>
                              <span
                                v-if="getFileUploadStatus('media', index) === 'uploaded' || getFileUploadStatus('media', index) === 'uploading'"
                                :class="getFileUploadStatusClass('media', index)"
                                class="inline-flex items-center gap-1 font-medium"
                              >
                                <Icon
                                  v-if="getFileUploadStatus('media', index) === 'uploaded'"
                                  name="ion:checkmark-circle"
                                  class="w-3.5 h-3.5"
                                />
                                <LoadingIcon
                                  v-else-if="getFileUploadStatus('media', index) === 'uploading'"
                                  size="12"
                                  color="#2563eb"
                                />
                                <span>{{ getFileUploadStatusLabel('media', index) }}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <button type="button" @click="removeMediaFile(index)" class="text-red-500 hover:text-red-700">
                          <Icon name="ion:close-circle" class="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Notice -->
                  <div class="p-3 bg-blue-50 rounded-md">
                    <p class="text-sm text-blue-800">
                      <Icon name="ion:information-circle" class="inline w-4 h-4 mr-1" />
                      <strong>Note:</strong>
                      Our team will contact you to schedule an appointment subject to availability.
                    </p>
                  </div>
                </div>

                  </Transition>
                </div>

                <!-- Navigation Buttons -->
                <div class="flex items-center justify-between pt-5 border-t mt-5">
                  <button
                    v-if="currentStep > 1"
                    type="button"
                    @click="prevStep"
                    class="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium"
                  >
                    <Icon name="ion:arrow-back" class="w-4 h-4" />
                    Back
                  </button>
                  <div v-else></div>

                  <button
                    v-if="currentStep < totalSteps"
                    type="button"
                    @click="nextStep"
                    :disabled="!canGoNext"
                    class="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-semibold"
                  >
                    Next
                    <Icon name="ion:arrow-forward" class="w-4 h-4" />
                  </button>

                  <button
                    v-else
                    type="submit"
                    :disabled="!isFormValid || isSubmitting || isUploadingFiles"
                    class="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-semibold"
                  >
                    <LoadingIcon v-if="isSubmitting" size="16" color="#fff" />
                    <span>{{ isSubmitting ? 'Submitting...' : (isUploadingFiles ? 'Uploading files...' : 'Submit Request') }}</span>
                  </button>
                </div>

              </form>
            </div>
          </div>

        </Transition>
      </div>

      <!-- Success Message -->
      <Transition name="scale-y" mode="out-in">
        <div v-if="submitMessage" class="mt-6 text-sm text-green-600 p-4 bg-green-50 rounded-md border border-green-200 max-w-3xl mx-auto">
          {{ submitMessage }}
        </div>
      </Transition>

      <!-- Error Message -->
      <Transition name="scale-y" mode="out-in">
        <div v-if="submitError" class="mt-6 text-sm text-red-600 p-4 bg-red-50 rounded-md border border-red-200 max-w-3xl mx-auto">
          {{ submitError }}
        </div>
      </Transition>

      <!-- Contact Information -->
      <div class="mt-10 bg-gray-50 border rounded-lg p-6 max-w-3xl mx-auto">
        <h3 class="text-base font-semibold mb-3">Need Immediate Assistance?</h3>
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
          <div class="flex items-center gap-3 md:col-span-2">
            <Icon name="ion:time" class="w-5 h-5 text-primary" />
            <div>
              <span class="font-medium">Office Hours:</span>
              <span class="ml-1 text-gray-600">Monday – Friday, 08:00 – 17:00</span>
            </div>
          </div>
        </div>
      </div>

    </main>
  </div>
</template>

<style scoped>
@keyframes kenBurns {
  0% { transform: scale(1); }
  100% { transform: scale(1.1); }
}

.ken-burns {
  animation: kenBurns 20s ease-in-out infinite alternate;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Step slide — forward (left) */
.slide-forward-enter-active,
.slide-forward-leave-active {
  transition: transform 0.28s ease, opacity 0.28s ease;
}

.slide-forward-enter-from {
  transform: translateX(40px);
  opacity: 0;
}

.slide-forward-leave-to {
  transform: translateX(-40px);
  opacity: 0;
}

/* Step slide — backward (right) */
.slide-backward-enter-active,
.slide-backward-leave-active {
  transition: transform 0.28s ease, opacity 0.28s ease;
}

.slide-backward-enter-from {
  transform: translateX(-40px);
  opacity: 0;
}

.slide-backward-leave-to {
  transform: translateX(40px);
  opacity: 0;
}
</style>
