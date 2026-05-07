import type { ServiceAttachmentType } from './serviceRequestUploadSession'

export const MAX_LABEL_FILE_SIZE = 10 * 1024 * 1024
export const MAX_MEDIA_FILE_SIZE = 20 * 1024 * 1024
export const MAX_LABEL_FILES = 3
export const MAX_MEDIA_FILES = 5
export const MAX_TOTAL_ATTACHMENT_SIZE = 30 * 1024 * 1024

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
export const ALLOWED_MEDIA_TYPES = [...ALLOWED_IMAGE_TYPES, 'video/mp4', 'video/webm']

export interface FileRuleInput {
  filename: string
  size: number
  contentType: string
  type: ServiceAttachmentType
}

export function validateServiceAttachmentFile(file: FileRuleInput): string | null {
  const maxSize = file.type === 'label' ? MAX_LABEL_FILE_SIZE : MAX_MEDIA_FILE_SIZE
  const allowedTypes = file.type === 'label' ? ALLOWED_IMAGE_TYPES : ALLOWED_MEDIA_TYPES
  const sizeMb = file.type === 'label' ? 10 : 20

  if (file.size > maxSize) return `File "${file.filename}" exceeds the ${sizeMb}MB size limit.`
  if (!allowedTypes.includes(file.contentType)) return `File "${file.filename}" is not a supported format.`
  return null
}

export function validateServiceAttachmentTotals(files: Array<{ type: ServiceAttachmentType; size: number }>): string | null {
  const labelCount = files.filter(f => f.type === 'label').length
  const mediaCount = files.filter(f => f.type === 'media').length
  const totalSize = files.reduce((sum, f) => sum + f.size, 0)

  if (labelCount > MAX_LABEL_FILES) return `Too many label files. Maximum ${MAX_LABEL_FILES} allowed.`
  if (mediaCount > MAX_MEDIA_FILES) return `Too many media files. Maximum ${MAX_MEDIA_FILES} allowed.`
  if (totalSize > MAX_TOTAL_ATTACHMENT_SIZE) return 'Total attachment size exceeds the 30MB limit. Please reduce the number or size of your files.'

  return null
}
