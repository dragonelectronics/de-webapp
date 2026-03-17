<script setup lang="ts">
// Meta tags for SEO
useHead({
  title: 'Careers | Dragon Electronics',
  meta: [
    {
      name: 'description',
      content: 'Join the Dragon Electronics team. Explore career opportunities and apply for open positions.'
    }
  ]
})

// Available job positions
const jobPositions = [
  {
    id: 'sales-demonstrator',
    title: 'Sales Demonstrator',
    location: 'Multiple Locations',
    type: 'Full Time',
    description: 'Join our retail team and help customers choose the right products for their needs. As a Sales Demonstrator, you will promote our products, provide professional advice and ensure an excellent shopping experience for every customer.',
    keyResponsibilities: [
      'Welcome and assist customers in a friendly and professional manner',
      'Provide clear information on product features, pricing, promotions, and after-sales services',
      'Prepare quotations, follow up with customers, and process orders accurately',
      'Support the sales team to achieve sales targets',
      'Maintain an attractive and organised shop display',
      'Work closely with colleagues to deliver excellent customer service'
    ],
    requirements: [
      'School Certificate or equivalent qualification',
      'Experience in sales or customer service is an advantage',
      'Good communication skills in English and French',
      'Customer-focused with strong interpersonal skills',
      'Basic knowledge of Microsoft Office tools',
      'Able to work independently and as part of a team'
    ],
    applyNote: 'We encourage you to apply even though you do not fully meet the requirements.'
  }
]

// Form state
const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  position: ''
})

// Position options including general application
const positionOptions = computed(() => [
  { id: 'general', title: 'General Application (No specific position)' },
  ...jobPositions
])

const files = ref<File[]>([])
const fileInput = ref<HTMLInputElement | null>(null)
const isSubmitting = ref(false)
const submitMessage = ref('')
const submitError = ref('')
const fileError = ref('')

// Max file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
]

// Form validation
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const isFormValid = computed(() => {
  return (
    form.fullName.trim() &&
    emailRegex.test(form.email) &&
    form.phone.trim() &&
    form.position &&
    files.value.length > 0
  )
})

// File handling
const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files) return

  fileError.value = ''
  const newFiles = Array.from(input.files)
  
  for (const file of newFiles) {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      fileError.value = `File "${file.name}" exceeds the 10MB limit. Please select a smaller file.`
      input.value = ''
      return
    }
    // Check file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      fileError.value = `File "${file.name}" is not a supported format. Please upload PDF, DOC, DOCX, JPG, or PNG files only.`
      input.value = ''
      return
    }
  }

  files.value = [...files.value, ...newFiles]
  
  // Reset input to allow selecting same file again
  input.value = ''
}

// Drag and drop handlers
const dragOver = ref(false)

const handleDragEnter = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  dragOver.value = true
}

const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  dragOver.value = false
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  dragOver.value = false

  const droppedFiles = e.dataTransfer?.files
  if (!droppedFiles || droppedFiles.length === 0) return

  fileError.value = ''
  const newFiles = Array.from(droppedFiles)
  
  for (const file of newFiles) {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      fileError.value = `File "${file.name}" exceeds the 10MB limit. Please select a smaller file.`
      return
    }
    // Check file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      fileError.value = `File "${file.name}" is not a supported format. Please upload PDF, DOC, DOCX, JPG, or PNG files only.`
      return
    }
  }

  files.value = [...files.value, ...newFiles]
}

const removeFile = (index: number) => {
  files.value = files.value.filter((_, i) => i !== index)
  fileError.value = ''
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
    submitError.value = 'Please fill in all required fields and upload your CV'
    return
  }

  isSubmitting.value = true
  submitError.value = ''
  submitMessage.value = ''

  try {
    // Convert files to base64
    const attachments = await Promise.all(
      files.value.map(async (file) => ({
        filename: file.name,
        content: await fileToBase64(file),
        contentType: file.type
      }))
    )

    // Get position title for submission
    const selectedPosition = positionOptions.value.find(p => p.id === form.position)
    const positionTitle = selectedPosition?.title || form.position

    // Call the API endpoint
    await $fetch('/api/careers', {
      method: 'POST',
      body: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        position: positionTitle,
        attachments
      }
    })

    submitMessage.value = 'Thank you for your application! We will review your CV and contact you if your profile matches our requirements'
    
    // Reset form
    form.fullName = ''
    form.email = ''
    form.phone = ''
    form.position = ''
    files.value = []
    fileError.value = ''

    // Clear success message after 8 seconds
    setTimeout(() => {
      submitMessage.value = ''
    }, 8000)
  } catch (error: any) {
    submitError.value = error?.data?.message || error?.message || 'Failed to submit application. Please try again later'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Hero Section with Image -->
    <section class="relative h-64 md:h-80 lg:h-[36rem] bg-gray-200 overflow-hidden">
      <img 
        src="/images/career/careers-hero.png" 
        alt="Join Dragon Electronics Team" 
        class="w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-r from-[rgb(204_0_68/69%)] to-[rgb(204_0_68/17%)]"></div>
      <!-- Hero Content -->
      <div class="absolute inset-0 flex items-end justify-center">
        <div class="text-center text-white px-4 mb-8 md:mb-12">
          <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">Interested in joining our Team?</h1>
          <p class="text-lg md:text-xl max-w-2xl mx-auto opacity-90">
            We encourage motivated candidates to apply even if they do not meet every requirement listed in the job descriptions
          </p>
        </div>
      </div>
    </section>

    <main class="container mx-auto px-4 py-8">

      <!-- 1. Why work at Dragon Electronics? -->
      <section class="mb-12">
        <h2 class="text-2xl font-bold mb-6">Why work at Dragon Electronics?</h2>

        <!-- Life at Dragon Electronics -->
        <div class="mb-10">
          <h3 class="text-lg font-semibold mb-3">Life at Dragon Electronics</h3>
          <p class="text-gray-600">
            At Dragon Electronics, we believe in “One Team Dragon Electronics Way.”
            Our employees work together with respect, professionalism and a shared goal of delivering the best service to our customers.
            With more than 60 years of experience in Mauritius, the company continues to grow while providing employees with a supportive environment where teamwork and dedication are valued.
          </p>
        </div>

        <div class="grid gap-8 md:grid-cols-3">
          <!-- Supportive Team -->
          <div class="bg-primary/5 rounded-lg border border-primary/10 p-6">
            <div class="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Icon name="ion:people" class="w-6 h-6 text-primary" />
            </div>
            <h3 class="text-lg font-semibold mb-3">Supportive Team</h3>
            <p class="text-sm text-gray-600">
              At Dragon Electronics, we believe in working together as "One Team Dragon Electronics Way". Everyone supports one another and shares knowledge, enabling us to provide the best service to our customers. We respect every role in the company and value the ideas and contributions of each person. When we work together with trust and respect, we achieve more as a team.
            </p>
          </div>

          <!-- Career Growth -->
          <div class="bg-primary/5 rounded-lg border border-primary/10 p-6">
            <div class="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Icon name="ion:trending-up" class="w-6 h-6 text-primary" />
            </div>
            <h3 class="text-lg font-semibold mb-3">Career Growth</h3>
            <p class="text-sm text-gray-600">
              Dragon Electronics encourages employees to learn and improve their skills. With many departments and locations across Mauritius, employees have the opportunity to gain new experience to grow professionally. We believe in recognising talent and giving employees the opportunity to take on new responsibilities as they grow within the company.
            </p>
          </div>

          <!-- Job Security -->
          <div class="bg-primary/5 rounded-lg border border-primary/10 p-6">
            <div class="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Icon name="ion:shield-checkmark" class="w-6 h-6 text-primary" />
            </div>
            <h3 class="text-lg font-semibold mb-3">Job Security</h3>
            <p class="text-sm text-gray-600">
              Dragon Electronics has been serving Mauritius for more than 60 years. The company continues to grow through strong partnerships and trusted brands. Our long history reflects stability and a clear commitment to the future. When employees join Dragon Electronics, they become part of a well-established company focusing on long-term success and continuous development.
            </p>
          </div>
        </div>
      </section>

      <!-- 5. Current Vacancies -->
      <section class="mb-12">
        <h2 class="text-2xl font-bold mb-6">Current Vacancies</h2>
        <div 
          v-for="job in jobPositions" 
          :key="job.id"
          class="bg-white rounded-lg border shadow-sm overflow-hidden"
        >
          <div class="p-6 border-b bg-gray-50">
            <h3 class="text-xl font-semibold mb-2">{{ job.title }}</h3>
            <div class="flex flex-wrap gap-3 text-sm text-gray-600">
              <span class="inline-flex items-center gap-1">
                <Icon name="ion:location-outline" class="w-4 h-4" />
                {{ job.location }}
              </span>
              <span class="inline-flex items-center gap-1">
                <Icon name="ion:time-outline" class="w-4 h-4" />
                {{ job.type }}
              </span>
            </div>
          </div>
          <div class="p-6 space-y-6">
            <div>
              <h4 class="font-semibold mb-2">Job Description</h4>
              <p class="text-gray-600">{{ job.description }}</p>
            </div>
            <div>
              <h4 class="font-semibold mb-2">Key Responsibilities</h4>
              <ul class="text-gray-600 space-y-2">
                <li v-for="(item, index) in job.keyResponsibilities" :key="index" class="flex items-start gap-2">
                  <Icon name="ion:ellipse" class="w-2 h-2 text-primary mt-2 flex-shrink-0" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 class="font-semibold mb-2">Requirements</h4>
              <ul class="text-gray-600 space-y-2">
                <li v-for="(req, index) in job.requirements" :key="index" class="flex items-start gap-2">
                  <Icon name="ion:ellipse" class="w-2 h-2 text-primary mt-2 flex-shrink-0" />
                  <span>{{ req }}</span>
                </li>
              </ul>
            </div>
            <p v-if="job.applyNote" class="text-sm text-primary font-medium">
              {{ job.applyNote }}
            </p>
          </div>
        </div>
      </section>

      <!-- Application Form -->
      <section class="mb-12">
        <div class="max-w-2xl mx-auto">
          <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-6 border-b">
              <h2 class="text-xl font-semibold">Apply Now</h2>
              <p class="text-sm text-gray-500 mt-1">Fill in the form below to submit your application</p>
            </div>
            <div class="p-6">
              <form @submit.prevent="handleSubmit" class="space-y-5">
                <!-- Full Name -->
                <div>
                  <label for="fullName" class="block text-sm font-medium mb-1">
                    Full Name <span class="text-red-500">*</span>
                  </label>
                  <input 
                    id="fullName" 
                    v-model="form.fullName"
                    placeholder="Enter your full name" 
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>

                <!-- Email -->
                <div>
                  <label for="email" class="block text-sm font-medium mb-1">
                    Email Address <span class="text-red-500">*</span>
                  </label>
                  <input 
                    id="email" 
                    type="email" 
                    v-model="form.email"
                    placeholder="your.email@example.com" 
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>

                <!-- Phone -->
                <div>
                  <label for="phone" class="block text-sm font-medium mb-1">
                    Phone Number <span class="text-red-500">*</span>
                  </label>
                  <input 
                    id="phone" 
                    type="tel" 
                    v-model="form.phone"
                    placeholder="+230 5xxx xxxx" 
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  />
                </div>

                <!-- Position Select -->
                <div>
                  <label for="position" class="block text-sm font-medium mb-1">
                    Position Applying For <span class="text-red-500">*</span>
                  </label>
                  <select 
                    id="position" 
                    v-model="form.position"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  >
                    <option value="" disabled>Select a position</option>
                    <option v-for="option in positionOptions" :key="option.id" :value="option.id">
                      {{ option.title }}
                    </option>
                  </select>
                  <p v-if="form.position === 'general'" class="text-xs text-gray-500 mt-1">
                    We'll keep your CV on file and contact you when a suitable position opens
                  </p>
                </div>

                <!-- File Upload -->
                <div>
                  <label class="block text-sm font-medium mb-1">
                    CV / Documents <span class="text-red-500">*</span>
                  </label>
                  <input 
                    ref="fileInput"
                    type="file" 
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    class="hidden"
                    @change="handleFileSelect"
                  />
                  <label
                    :for="`file-input-${Math.random()}`"
                    :class="[
                      'block border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer',
                      dragOver 
                        ? 'border-primary bg-primary/5 scale-105' 
                        : 'border-gray-300 hover:border-primary'
                    ]"
                    @click="fileInput?.click()"
                    @dragenter.prevent.stop="handleDragEnter"
                    @dragleave.prevent.stop="handleDragLeave"
                    @dragover.prevent.stop="handleDragOver"
                    @drop.prevent.stop="handleDrop"
                  >
                    <Icon name="ion:cloud-upload-outline" class="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p class="text-sm text-gray-600">
                      {{ dragOver ? 'Drop files here' : 'Click to upload or drag and drop' }}
                    </p>
                    <p class="text-xs text-gray-400 mt-1">
                      PDF, DOC, DOCX, JPG, PNG (max 10MB each)
                    </p>
                  </label>

                  <!-- File Error Message -->
                  <Transition name="scale-y" mode="out-in">
                    <div v-if="fileError" class="mt-3 text-sm text-red-600 p-3 bg-red-50 rounded-md border border-red-200 flex items-start gap-2">
                      <Icon name="ion:alert-circle" class="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <span>{{ fileError }}</span>
                    </div>
                  </Transition>

                  <!-- Selected Files List -->
                  <div v-if="files.length > 0" class="mt-3 space-y-2">
                    <div 
                      v-for="(file, index) in files" 
                      :key="index"
                      class="flex items-center justify-between p-2 bg-gray-50 rounded-md"
                    >
                      <div class="flex items-center gap-2 min-w-0">
                        <Icon name="ion:document-outline" class="w-5 h-5 text-gray-500 flex-shrink-0" />
                        <span class="text-sm truncate">{{ file.name }}</span>
                        <span class="text-xs text-gray-400">({{ formatFileSize(file.size) }})</span>
                      </div>
                      <button 
                        type="button"
                        @click="removeFile(index)"
                        class="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Icon name="ion:close" class="w-5 h-5" />
                      </button>
                    </div>
                  </div>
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
                  class="w-full px-4 py-3 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <LoadingIcon v-if="isSubmitting" size="18" color="#fff" />
                  <span>{{ isSubmitting ? 'Submitting...' : 'Submit Application' }}</span>
                </button>
              </form>
            </div>
          </div>

          <!-- Disclaimer -->
          <div class="mt-6 p-4 bg-gray-50 rounded-lg border">
            <div class="flex gap-3">
              <Icon name="ion:information-circle-outline" class="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
              <div class="text-sm text-gray-600">
                <p class="font-medium mb-1">Application Disclaimer</p>
                <p>
                  By submitting this application, you consent to Dragon Electronics storing and processing 
                  your personal information for recruitment purposes. We will review all applications and 
                  contact shortlisted candidates within 2-3 weeks. If you do not hear from us within this 
                  period, please consider your application unsuccessful for this particular role
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
