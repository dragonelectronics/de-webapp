<script setup lang="ts">
import { postMultipartFormJson } from '~/composables/useMultipartFormPost'
import { useWpSubmitForm } from '~/composables/useWpSubmitForm'

const route = useRoute();
const router = useRouter();
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Careers',
  description: 'Join the Dragon Electronics team. Explore career opportunities and apply for open positions.',
  ogTitle: 'Careers at Dragon Electronics',
  ogDescription: 'Join the Dragon Electronics team. Explore career opportunities and apply for open positions.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/careers` }],
});

type JobPosition = {
  id: string;
  title: string;
  location: string;
  type: string;
  description: string;
  keyResponsibilities: string[];
  requirements: string[];
};

// Available job positions (aligned with /public/positions/*.docx)
const jobPositions: JobPosition[] = [
  {
    id: 'customer service clerk',
    title: 'Customer Service Clerk',
    location: 'Head Office (Mauritius)',
    type: 'Full Time',
    description:
      'We are looking for a friendly and customer-focused Customer Service Clerk to join our team. If you have good communication skills, enjoy helping customers and work well in a fast-paced environment, We would love to hear from you.',
    keyResponsibilities: [
      'Comply with all operational procedures, administrative processes, company policies and internal rules and regulations.',
      'Adhere to all health and safety policies and contribute to maintaining a safe working environment.',
      'Deliver excellent customer service and provide prompt and professional support to customers.',
      'Ensure every customer receives a positive and high quality service experience.',
      'Complete all assigned tasks within the required deadlines and ensure there are no outstanding or delayed work items.',
      'Maintain the Front Office in a clean, tidy and well-organised condition at all times.',
      'Work collaboratively with colleagues and promote teamwork in line with Dragon Electronics values.',
      'Keep your workstation clean, organised and presentable throughout the working day.',
      'Report any operational issues, risks or potential problems to Management promptly and proactively.',
      'Perform any other related duties as assigned by Management in the best interest of the Company.'

    ],
    requirements: [
      'Minimum School Certificate (SC) or equivalent.',
      'Previous experience in customer service or a front office role will be an advantage.',
      'Good communication and interpersonal skills.',
      'Customer focused with a professional and positive attitude.',
      'Basic computer literacy (Microsoft Office).',
      'Good organisational skills and attention to detail.',
      'Ability to work independently and as part of a team.',
      'Reliable, punctual and able to work under pressure.'
    ]
  },
  {
    id: 'sales-demonstrator',
    title: 'Sales Demonstrator',
    location: 'Multiple Locations',
    type: 'Full Time | Part Time',
    description:
      'We are looking for a dynamic and customer-focused Sales Demonstrator to join our team.',
    keyResponsibilities: [
      'Assist customers and provide product information to support sales',
      'Promote products and help achieve sales targets',
      'Prepare quotations and follow up with customers',
      'Process orders accurately and handle customer queries',
      'Maintain an attractive and organised showroom'
    ],
    requirements: [
      'School Certificate or equivalent',
      "1–2 years' experience in sales or customer service",
      'Good communication skills in English and French',
      'Customer-oriented with strong interpersonal skills',
      'Basic IT knowledge and ability to work in a team',
      'Flexible to work shifts and weekends'
    ]
  },
  {
    id: 'air-conditioning-helper',
    title: 'Air Conditioning Helper',
    location: 'On-site (Mauritius)',
    type: 'Full Time',
    description:
      'We are looking for a motivated and physically fit Air Conditioning Helper to support our technicians in installation, maintenance and repair of air conditioning systems.',
    keyResponsibilities: [
      'Assist technicians with installation, servicing and repairs of AC units',
      'Help with loading, unloading and handling of tools and equipment',
      'Support cleaning, maintenance and basic troubleshooting tasks',
      'Ensure work areas are clean, organised and safe',
      'Follow instructions and safety guidelines at all times'
    ],
    requirements: [
      'Basic education with interest in technical or HVAC work',
      'Physically fit and able to handle manual work',
      'Willingness to learn and develop new skills',
      'Team player with a responsible attitude',
      'Flexible to work on sites and in different conditions'
    ]
  },
  {
    id: 'delivery-driver-25t',
    title: 'Delivery Driver – 2.5T Lorry',
    location: 'Mauritius',
    type: 'Full Time',
    description:
      'We are looking for a reliable and customer-focused Delivery Driver to handle deliveries and basic installations at customer sites.',
    keyResponsibilities: [
      'Deliver and install products safely and on time',
      'Verify items during loading and delivery',
      'Assist with unloading and basic setup at customer premises',
      'Provide simple guidance to customers on product use',
      'Maintain vehicle cleanliness and follow safety regulations'
    ],
    requirements: [
      'Form 3 / Grade 9',
      'Valid and clean private vehicle driving licence (2.5T)',
      'Previous delivery experience is an advantage',
      'Good communication and customer service skills',
      'Physically fit and able to handle goods',
      'Flexible to work shifts and odd hours'
    ]
  },
  {
    id: 'goods-vehicle-driver',
    title: 'Goods Vehicle Driver',
    location: 'Mauritius',
    type: 'Full Time',
    description:
      'We are looking for an experienced Goods Vehicle Driver to ensure safe and timely delivery of products across different locations.',
    keyResponsibilities: [
      'Carry out multiple deliveries and collections efficiently',
      'Ensure goods are securely loaded and transported safely',
      'Complete delivery documentation accurately',
      'Support loading and unloading with the team',
      'Maintain vehicle condition and follow health and safety rules'
    ],
    requirements: [
      'Form 3 / Grade 9',
      'Valid, clean goods vehicle driving licence',
      'Experience in a similar role preferred',
      'Good sense of responsibility and time management',
      'Physically fit with good eyesight',
      'Able to work under pressure and flexible hours'
    ]
  },
  {
    id: 'technician-home-appliances',
    title: 'Technician – Home Appliances',
    location: 'Service Centre & customer sites',
    type: 'Full Time',
    description:
      'We are looking for a skilled and reliable Home Appliances Technician to join our Service Centre team.',
    keyResponsibilities: [
      'Diagnose and repair appliances such as TVs, refrigerators, washing machines, ovens and air conditioners',
      'Carry out routine maintenance and installations at customer sites',
      'Troubleshoot electrical and mechanical issues efficiently',
      'Provide basic guidance to customers on proper use and care of appliances',
      'Maintain accurate service records and ensure high service standards'
    ],
    requirements: [
      'Experience in appliance repair or a similar technical role',
      'Good knowledge of electrical and mechanical systems',
      'Strong problem-solving and troubleshooting skills',
      'Good communication and customer service skills',
      'Valid driving licence is an advantage'
    ]
  },
  {
    id: 'warehouse-lorry-attendant',
    title: 'Warehouse & Lorry Attendant',
    location: 'Warehouse & deliveries (Mauritius)',
    type: 'Full Time',
    description:
      'We are looking for a reliable and physically fit Warehouse & Lorry Attendant to support our daily warehouse and delivery operations.',
    keyResponsibilities: [
      'Assist with loading and unloading of goods safely',
      'Support deliveries and ensure items reach customers on time',
      'Handle receiving, storing and dispatching of stock',
      'Maintain cleanliness and organisation of the warehouse',
      'Follow safety procedures and report any issues'
    ],
    requirements: [
      'Basic education; previous warehouse experience is an advantage',
      'Physically fit and able to handle heavy items',
      'Responsible team player with a good work attitude',
      'Willing to work flexible hours when needed'
    ]
  },
  {
    id: 'maintenance-staff',
    title: 'Maintenance Staff',
    location: 'Mauritius',
    type: 'Full Time',
    description:
      'We are looking for a reliable and hardworking Maintenance Staff member to join our team and ensure the proper upkeep and maintenance of our premises and facilities.',
    keyResponsibilities: [
      'Carry out routine maintenance and repair work on buildings and facilities',
      'Perform basic electrical, plumbing, painting and general repair tasks',
      'Inspect premises regularly to identify maintenance issues and ensure timely repairs',
      'Assist with the installation, servicing and maintenance of equipment',
      'Assist with shop renovations and other projects',
      'Respond promptly to maintenance requests and breakdowns',
      'Ensure that all maintenance work is carried out safely and efficiently',
      'Maintain cleanliness and proper organisation of tools and maintenance areas'
    ],
    requirements: [
      'Previous experience in general maintenance or a similar role',
      'Basic knowledge of electrical, plumbing and general repair work',
      'Ability to use maintenance tools and equipment safely',
      'Good problem-solving skills and attention to detail',
      'Ability to work independently and as part of a team',
      'Reliable, hardworking and physically fit',
      'Valid driving licence is an advantage'
    ]
  },

  //   {
  //   id: 'assistant-accountant',
  //   title: 'Assistant Accountant',
  //   location: 'Head Office (Mauritius)',
  //   type: 'Full Time',
  //   description:
  //     'We are looking for a reliable and detail-oriented Assistant Accountant to support our Account Department at the Head Office',
  //   keyResponsibilities: [
  //     'Thorough understanding of bookkeeping practices and procedures',
  //     'Allocate expenditures to correct accounts',
  //     'Check and analyze petty cash expenses',
  //     'Assist in Accounts Payable when necessary',
  //     'Post journal entries to general ledger',
  //     'Prepare VAT return',
  //     'Prepare accounting reports and other financial statements',
  //     'Prepare monthly management accounts',
  //     'Prepare working schedules for auditors',
  //     'Help prepare reports for audited financial statements',
  //     'Perform other duties as assigned',
  //   ],
  //   requirements: [
  //     'HSC',
  //     'ACCA Level 1 and/or Degree in Accounting',
  //     'Some relevant experience',
  //     'Comprehensive knowledge of accounting principles and practices',
  //     'Knowledge of Ms Office (Excel /PowerPoint)',
  //     'Good verbal and written communication skills',
  //   ]
  // }
];

const SHOW_CLOSING_DATE = true;
const CLOSING_INTERVAL_DAYS = 16;
const BASE_CLOSING_DATE = new Date(2026, 8, 30); // 30 Sep 2026

const getRollingClosingDate = (): string => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const closing = new Date(BASE_CLOSING_DATE);
  closing.setHours(0, 0, 0, 0);

  while (closing <= today) {
    closing.setDate(closing.getDate() + CLOSING_INTERVAL_DAYS);
  }

  return closing.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

const openJobId = ref<string | null>(null);

const toggleJobPanel = (id: string) => {
  openJobId.value = openJobId.value === id ? null : id;
};

const applicationFormEl = ref<HTMLElement | null>(null);

const scrollToApplicationForm = () => {
  applicationFormEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const SPONTANEOUS_POSITION_ID = 'spontaneous';

const goToSpontaneousApplication = async () => {
  form.position = SPONTANEOUS_POSITION_ID;
  await nextTick();
  scrollToApplicationForm();
};

const applyForJob = async (jobId: string) => {
  form.position = jobId;
  await nextTick();
  scrollToApplicationForm();
};

// Form state
const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  position: '',
  message: ''
});

onMounted(async () => {
  const apply = route.query.apply;
  if (apply === SPONTANEOUS_POSITION_ID || apply === 'general') {
    form.position = SPONTANEOUS_POSITION_ID;
    await nextTick();
    scrollToApplicationForm();
    if (apply === 'general') {
      await router.replace({ query: { ...route.query, apply: SPONTANEOUS_POSITION_ID } });
    }
  }
});

// Position options including spontaneous application
const positionOptions = computed(() => [
  { id: SPONTANEOUS_POSITION_ID, title: 'Spontaneous Application' },
  ...jobPositions
]);

const files = ref<File[]>([])
const fileInput = ref<HTMLInputElement | null>(null);
const fileInputId = 'careers-cv-upload';
const isSubmitting = ref(false)
const uploadProgressPercent = ref<number | null>(null)
const awaitingServer = ref(false)

const submitActionLabel = computed(() => {
  if (!isSubmitting.value) return 'Submit Application'
  if (awaitingServer.value) return 'Processing…'
  if (uploadProgressPercent.value !== null) return `Uploading ${uploadProgressPercent.value}%`
  return 'Starting upload…'
})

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

const { submitUrl } = useWpSubmitForm()

const getFileStatus = (index: number): 'uploaded' | 'uploading' | 'pending' => {
  void index
  return 'pending'
}

// Form submit handler
const handleSubmit = async () => {
  if (!isFormValid.value) {
    submitError.value = 'Please fill in all required fields and upload your CV'
    return
  }

  isSubmitting.value = true
  uploadProgressPercent.value = null
  awaitingServer.value = false
  submitError.value = ''
  submitMessage.value = ''

  try {
    // Get position title for submission
    const selectedPosition = positionOptions.value.find(p => p.id === form.position)
    const positionTitle = selectedPosition?.title || form.position
    const payload = new FormData()
    payload.append('form_type', 'career')
    payload.append('website', '')
    payload.append('fullName', form.fullName)
    payload.append('email', form.email)
    payload.append('phone', form.phone)
    payload.append('position', positionTitle)
    if (form.message.trim()) payload.append('message', form.message)
    for (const file of files.value) {
      payload.append('file', file, file.name)
    }

    const data = await postMultipartFormJson<{ success?: boolean; message?: string }>(submitUrl, payload, {
      timeoutMs: 180000,
      onUploadProgress: (pct: number) => {
        uploadProgressPercent.value = pct
      },
      onUploadFinished: () => {
        awaitingServer.value = true
      }
    })

    if (data && data.success === false) {
      submitError.value = data.message || 'Request was not accepted. Please try again later.'
      return
    }

    submitMessage.value =
      'Thank you for your application! We will review your CV and contact you if your profile matches our requirements'
    
    // Reset form
    form.fullName = ''
    form.email = ''
    form.phone = ''
    form.position = ''
    form.message = ''
    files.value = []
    fileError.value = ''

    // Clear success message after 8 seconds
    setTimeout(() => {
      submitMessage.value = ''
    }, 8000)
  } catch (error: any) {
    if (
      error?.name === 'AbortError' ||
      error?.cause?.name === 'AbortError' ||
      error?.code === 'ETIMEDOUT' ||
      error?.cause?.code === 'ETIMEDOUT'
    ) {
      submitError.value = 'Submission timed out. Please try again in a few moments.'
      return
    }
    if (error?.statusCode === 429 || error?.data?.statusCode === 429) {
      submitError.value = 'Too many attempts in a short time. Please wait around 15 minutes before trying again.'
      return
    }
    submitError.value = error?.data?.message || error?.message || 'Failed to submit application. Please try again later'
  } finally {
    isSubmitting.value = false
    uploadProgressPercent.value = null
    awaitingServer.value = false
  }
}

onBeforeRouteLeave(() => {
  if (isSubmitting.value) {
    return confirm('Your submission is still uploading. Leave this page?')
  }
})

if (import.meta.client) {
  const warnOnUnload = (e: BeforeUnloadEvent) => {
    if (isSubmitting.value) {
      e.preventDefault()
      e.returnValue = ''
    }
  }
  onMounted(() => window.addEventListener('beforeunload', warnOnUnload))
  onUnmounted(() => window.removeEventListener('beforeunload', warnOnUnload))
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Hero Section with Image -->
    <section class="relative h-[24rem] md:h-80 lg:h-[36rem] bg-gray-200 overflow-hidden">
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
          <button
            type="button"
            class="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border-2 border-white/90 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(204_0_68/40%)]"
            @click="goToSpontaneousApplication"
          >
            <Icon name="ion:paper-plane-outline" class="h-5 w-5" aria-hidden="true" />
            Spontaneous application
          </button>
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
            At Dragon Electronics, we believe in <b>“One Team Dragon Electronics Way.”</b>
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
      <section class="mb-12" aria-labelledby="vacancies-heading">
        <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="vacancies-heading" class="text-2xl font-bold">Current Vacancies</h2>
          <button
            type="button"
            class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-auto"
            @click="goToSpontaneousApplication"
          >
            <Icon name="ion:paper-plane-outline" class="h-5 w-5" aria-hidden="true" />
            Spontaneous application
          </button>
        </div>

        <p class="mb-6 text-sm text-gray-600">
          Tap a role to expand the full description. You can also apply without a specific vacancy using the button above.
        </p>

        <div class="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div v-for="job in jobPositions" :key="job.id">
            <button
              type="button"
              class="flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:p-5"
              :aria-expanded="openJobId === job.id"
              :aria-controls="`job-panel-${job.id}`"
              @click="toggleJobPanel(job.id)"
            >
              <div class="min-w-0 flex-1">
                <h3 class="text-lg font-semibold text-gray-900">{{ job.title }}</h3>
                <div class="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                  <span class="inline-flex items-center gap-1.5">
                    <Icon name="ion:location-outline" class="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {{ job.location }}
                  </span>
                  <span class="inline-flex items-center gap-1.5">
                    <Icon name="ion:time-outline" class="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {{ job.type }}
                  </span>
                </div>
              </div>
              <Icon
                :name="openJobId === job.id ? 'ion:chevron-up' : 'ion:chevron-down'"
                class="mt-1 h-6 w-6 shrink-0 text-gray-400"
                aria-hidden="true"
              />
            </button>

            <div
              v-show="openJobId === job.id"
              :id="`job-panel-${job.id}`"
              class="border-t border-gray-100 bg-gray-50/60 px-4 pb-5 pt-4 sm:px-5"
            >
              <div class="space-y-5">
                <div>
                  <h4 class="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Overview</h4>
                  <p class="text-gray-700">{{ job.description }}</p>
                </div>
                <div>
                  <h4 class="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Key responsibilities</h4>
                  <ul class="space-y-2 text-gray-700">
                    <li v-for="(item, index) in job.keyResponsibilities" :key="index" class="flex items-start gap-2">
                      <Icon name="ion:ellipse" class="mt-2 h-2 w-2 shrink-0 text-primary" aria-hidden="true" />
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 class="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Requirements</h4>
                  <ul class="space-y-2 text-gray-700">
                    <li v-for="(req, index) in job.requirements" :key="index" class="flex items-start gap-2">
                      <Icon name="ion:ellipse" class="mt-2 h-2 w-2 shrink-0 text-primary" aria-hidden="true" />
                      <span>{{ req }}</span>
                    </li>
                  </ul>
                </div>
                <div
                  class="flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center"
                  :class="SHOW_CLOSING_DATE ? 'sm:justify-between' : 'sm:justify-end'"
                >
                  <span v-show="SHOW_CLOSING_DATE" class="inline-flex items-center gap-1.5 text-sm text-gray-500">
                    <Icon name="ion:calendar-outline" class="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    Closing date: <span class="font-medium text-gray-700">{{ getRollingClosingDate() }}</span>
                  </span>
                  <button
                    type="button"
                    class="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    @click="applyForJob(job.id)"
                  >
                    Apply for this role
                    <Icon name="ion:arrow-down" class="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Application Form -->
      <section
        id="careers-application-form"
        ref="applicationFormEl"
        class="mb-12 scroll-mt-24 md:scroll-mt-28"
        tabindex="-1"
      >
        <div class="max-w-2xl mx-auto">
          <div class="bg-white rounded-lg border shadow-sm">
            <div class="p-6 border-b">
              <h2 class="text-xl font-semibold">Apply Online Now</h2>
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
                  <p v-if="form.position === 'spontaneous'" class="text-xs text-gray-500 mt-1">
                    We'll keep your CV on file and contact you when a suitable position opens
                  </p>
                </div>

                <!-- Message -->
                <div>
                  <label for="message" class="block text-sm font-medium mb-1">
                    Additional Message <span class="text-gray-400 font-normal">[optional]</span>
                  </label>
                  <textarea
                    id="message"
                    v-model="form.message"
                    rows="4"
                    placeholder="Anything you'd like to add - cover letter, availability, motivation, questions..."
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white resize-y text-sm"
                  />
                </div>

                <!-- File Upload -->
                <div>
                  <label class="block text-sm font-medium mb-1">
                    CV | Documents <span class="text-red-500">*</span>
                  </label>
                  <input 
                    :id="fileInputId"
                    ref="fileInput"
                    type="file" 
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    class="hidden"
                    @change="handleFileSelect"
                  />
                  <label
                    :for="fileInputId"
                    :class="[
                      'block border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer',
                      dragOver 
                        ? 'border-primary bg-primary/5 scale-105' 
                        : 'border-gray-300 hover:border-primary'
                    ]"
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
                        <div class="min-w-0">
                          <p class="text-sm truncate">{{ file.name }}</p>
                          <div class="flex items-center gap-2 text-xs">
                            <span class="text-gray-400">{{ formatFileSize(file.size) }}</span>
                            <span
                              v-if="getFileStatus(index) === 'uploaded' || getFileStatus(index) === 'uploading'"
                              :class="getFileStatus(index) === 'uploaded' ? 'text-green-600' : 'text-blue-600'"
                              class="inline-flex items-center gap-1 font-medium"
                            >
                              <Icon
                                v-if="getFileStatus(index) === 'uploaded'"
                                name="ion:checkmark-circle"
                                class="w-3.5 h-3.5"
                              />
                              <LoadingIcon
                                v-else-if="getFileStatus(index) === 'uploading'"
                                size="12"
                                color="#2563eb"
                              />
                              <span>{{ getFileStatus(index) === 'uploaded' ? 'Uploaded' : 'Uploading...' }}</span>
                            </span>
                          </div>
                        </div>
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

                <div v-if="isSubmitting" class="space-y-2 mt-2">
                  <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-primary transition-[width] duration-200 ease-out rounded-full"
                      :style="{
                        width: awaitingServer
                          ? '100%'
                          : `${uploadProgressPercent ?? 0}%`
                      }"
                    />
                  </div>
                  <p class="text-xs text-center text-gray-600">{{ submitActionLabel }}</p>
                  <p class="text-xs text-center text-amber-800 bg-amber-50 rounded-md px-3 py-2 border border-amber-100">
                    Do not close this tab until the upload finishes — large files can take several minutes.
                  </p>
                </div>
                
                <button 
                  type="submit" 
                  :disabled="!isFormValid || isSubmitting"
                  class="w-full px-4 py-3 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <LoadingIcon v-if="isSubmitting" size="18" color="#fff" />
                  <span>{{ submitActionLabel }}</span>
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
                  By submitting this application you consent to Dragon Electronics storing and processing your personal information for recruitment purposes. We review applications on an ongoing basis and we will contact shortlisted candidates promptly. Please consider your application unsuccessful if we do not contact you back.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
