export const CAREERS_MAX_FILE_SIZE = 10 * 1024 * 1024
export const CAREERS_ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
]

export function validateCareerAttachmentFile(file: { filename: string; size: number; contentType: string }): string | null {
  if (file.size > CAREERS_MAX_FILE_SIZE) {
    return `File "${file.filename}" exceeds the 10MB size limit.`
  }
  if (!CAREERS_ALLOWED_TYPES.includes(file.contentType)) {
    return `File "${file.filename}" is not a supported format. Please upload PDF, DOC, DOCX, JPG, or PNG files only.`
  }
  return null
}
