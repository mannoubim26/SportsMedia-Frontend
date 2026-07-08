import { api } from './client'
import type { UploadResult } from './types'

export function uploadImage(file: File): Promise<UploadResult> {
  const fd = new FormData()
  fd.append('image', file)
  return api.post<UploadResult>('/upload', fd)
}
