<script setup lang="ts">
/**
 * FileUploadZone — eager-upload file picker.
 * Files are uploaded to /api/service-request-upload immediately on selection.
 * Per-file status: uploading → ✅ uploaded | ❌ error (with retry).
 * iOS-safe: uses a plain div + programmatic .click() — avoids the double-picker bug.
 */

interface UploadedFileEntry {
  id: string
  file: File
  status: 'uploading' | 'uploaded' | 'error'
  token?: string
  error?: string
}

const props = withDefaults(defineProps<{
  fileType: 'label' | 'media'
  maxFiles?: number
  maxFileSizeMb?: number
  label?: string
  hint?: string
}>(), {
  maxFiles: 5,
  maxFileSizeMb: 20,
})

const emit = defineEmits<{
  'update:tokens': [tokens: string[]]
  'update:uploading': [uploading: boolean]
}>()

const ALLOWED_LABEL_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
const ALLOWED_MEDIA_TYPES = [...ALLOWED_LABEL_TYPES, 'video/mp4', 'video/webm']

const files = ref<UploadedFileEntry[]>([])
const inputEl = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)

const allowedTypes = computed(() =>
  props.fileType === 'label' ? ALLOWED_LABEL_TYPES : ALLOWED_MEDIA_TYPES
)

const acceptAttr = computed(() =>
  props.fileType === 'label'
    ? 'image/jpeg,image/jpg,image/png,application/pdf'
    : 'image/jpeg,image/jpg,image/png,application/pdf,video/mp4,video/webm'
)

const formatHint = computed(() =>
  props.fileType === 'label'
    ? `JPEG, PNG, PDF · Max ${props.maxFiles} files · ${props.maxFileSizeMb}MB each`
    : `JPEG, PNG, PDF, MP4, WEBM · Max ${props.maxFiles} files · ${props.maxFileSizeMb}MB each`
)

const isUploading = computed(() => files.value.some(f => f.status === 'uploading'))
const uploadedTokens = computed(() =>
  files.value.filter(f => f.status === 'uploaded' && f.token).map(f => f.token!)
)
const atCapacity = computed(() => files.value.filter(f => f.status !== 'error').length >= props.maxFiles)

watch(isUploading, val => emit('update:uploading', val))
watch(uploadedTokens, tokens => emit('update:tokens', tokens), { deep: true })

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

// iOS-safe trigger — no label wrapper
const triggerInput = () => {
  if (atCapacity.value) return
  inputEl.value?.click()
}

const validateFile = (file: File): string | null => {
  if (!allowedTypes.value.includes(file.type)) {
    const allowed = props.fileType === 'label' ? 'JPEG, PNG, PDF' : 'JPEG, PNG, PDF, MP4, WEBM'
    return `"${file.name}" is not a supported format. Allowed: ${allowed}.`
  }
  if (file.size > props.maxFileSizeMb * 1024 * 1024) {
    return `"${file.name}" exceeds the ${props.maxFileSizeMb}MB limit.`
  }
  return null
}

const doUpload = async (entry: UploadedFileEntry) => {
  entry.status = 'uploading'
  entry.error = undefined
  entry.token = undefined

  try {
    const formData = new FormData()
    formData.append('file', entry.file)
    formData.append('type', props.fileType)

    // Use native fetch — $fetch/ofetch can corrupt the multipart/form-data
    // Content-Type boundary. The browser sets it correctly when you let it.
    const response = await fetch('/api/service-request-upload', {
      method: 'POST',
      body: formData
      // ⚠️ Do NOT set Content-Type — browser must auto-set it with the boundary
    })

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}))
      throw new Error(errBody?.message || `Upload failed (${response.status})`)
    }

    const result: { token: string; filename: string } = await response.json()
    entry.token = result.token
    entry.status = 'uploaded'
  } catch (err: any) {
    entry.status = 'error'
    entry.error = err?.data?.message || err?.message || 'Upload failed. Please try again.'
  }
}

const addFiles = (incoming: File[]) => {
  for (const file of incoming) {
    const activeCount = files.value.filter(f => f.status !== 'error').length
    if (activeCount >= props.maxFiles) break

    const validationError = validateFile(file)
    const entry = reactive<UploadedFileEntry>({
      id: Math.random().toString(36).slice(2),
      file,
      status: 'uploading',
      error: validationError || undefined,
    })

    if (validationError) {
      entry.status = 'error'
      files.value.push(entry)
      continue
    }

    files.value.push(entry)
    doUpload(entry)
  }
}

const handleInputChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (!input.files?.length) return
  addFiles(Array.from(input.files))
  input.value = '' // allow same file re-selection after remove
}

const retryUpload = (entry: UploadedFileEntry) => doUpload(entry)

const removeFile = (id: string) => {
  const idx = files.value.findIndex(f => f.id === id)
  if (idx !== -1) files.value.splice(idx, 1)
}

// Drag-and-drop (desktop only — iOS doesn't support it well, but we safely ignore)
const handleDragOver = (e: DragEvent) => { e.preventDefault(); dragOver.value = true }
const handleDragLeave = (e: DragEvent) => { e.preventDefault(); dragOver.value = false }
const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  dragOver.value = false
  const dropped = e.dataTransfer?.files
  if (dropped?.length) addFiles(Array.from(dropped))
}
</script>

<template>
  <div>
    <!-- Drop zone -->
    <div
      role="button"
      tabindex="0"
      :aria-label="`Upload ${fileType} files`"
      :class="[
        'border-2 border-dashed rounded-lg p-5 text-center transition-all duration-200 select-none',
        atCapacity
          ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
          : dragOver
            ? 'border-primary bg-primary/5 scale-[1.01] cursor-copy'
            : 'border-gray-300 hover:border-primary hover:bg-gray-50 cursor-pointer'
      ]"
      @click="triggerInput"
      @keydown.enter.space.prevent="triggerInput"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <Icon
        :name="fileType === 'media' ? 'ion:videocam-outline' : 'ion:cloud-upload-outline'"
        class="w-7 h-7 mx-auto mb-2 text-gray-400"
      />
      <p class="text-sm text-gray-600 font-medium mb-0.5">
        {{ atCapacity ? `Maximum ${maxFiles} files reached` : dragOver ? 'Drop files here' : 'Click to upload or drag and drop' }}
      </p>
      <p class="text-xs text-gray-400">{{ formatHint }}</p>
    </div>

    <!-- Hidden input — no label wrapper to avoid iOS double-picker -->
    <input
      ref="inputEl"
      type="file"
      :accept="acceptAttr"
      multiple
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="handleInputChange"
    />

    <!-- File list -->
    <TransitionGroup
      name="file-list"
      tag="div"
      class="mt-3 space-y-2"
    >
      <div
        v-for="entry in files"
        :key="entry.id"
        :class="[
          'flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm transition-colors',
          entry.status === 'uploaded' ? 'border-green-200 bg-green-50' :
          entry.status === 'error'    ? 'border-red-200 bg-red-50' :
                                        'border-gray-200 bg-white'
        ]"
      >
        <!-- Icon / status -->
        <div class="flex-shrink-0 w-6 h-6 flex items-center justify-center">
          <LoadingIcon v-if="entry.status === 'uploading'" size="16" />
          <Icon v-else-if="entry.status === 'uploaded'" name="ion:checkmark-circle" class="w-5 h-5 text-green-500" />
          <Icon v-else name="ion:alert-circle" class="w-5 h-5 text-red-500" />
        </div>

        <!-- Filename + size / error -->
        <div class="flex-1 min-w-0">
          <p class="font-medium truncate leading-tight" :class="entry.status === 'error' ? 'text-red-700' : 'text-gray-800'">
            {{ entry.file.name }}
          </p>
          <p v-if="entry.status === 'error'" class="text-xs text-red-600 mt-0.5 leading-tight">{{ entry.error }}</p>
          <p v-else class="text-xs text-gray-400 mt-0.5">
            {{ formatFileSize(entry.file.size) }}
            <span v-if="entry.status === 'uploading'" class="ml-1 text-primary">Uploading…</span>
            <span v-else-if="entry.status === 'uploaded'" class="ml-1 text-green-600 font-medium">Uploaded ✓</span>
          </p>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-1 flex-shrink-0">
          <button
            v-if="entry.status === 'error'"
            type="button"
            class="text-xs text-primary hover:text-primary-dark font-medium px-2 py-1 rounded hover:bg-primary/5 transition-colors"
            @click.stop="retryUpload(entry)"
          >
            Retry
          </button>
          <button
            type="button"
            class="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            :title="`Remove ${entry.file.name}`"
            @click.stop="removeFile(entry.id)"
          >
            <Icon name="ion:close" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.file-list-enter-active,
.file-list-leave-active {
  transition: all 0.2s ease;
}
.file-list-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}
.file-list-leave-to {
  opacity: 0;
  transform: translateX(8px);
}
.file-list-move {
  transition: transform 0.2s ease;
}
</style>
