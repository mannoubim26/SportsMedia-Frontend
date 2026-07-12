import { api } from './client'
import type { Profile } from './types'

export interface ProfileInput {
  name?: string
  age?: number
  bio?: string
  profile_picture?: File | null
}

function toFormData(input: ProfileInput): FormData {
  const fd = new FormData()
  if (input.name !== undefined) fd.append('name', input.name)
  if (input.age !== undefined) fd.append('age', String(input.age))
  if (input.bio !== undefined) fd.append('bio', input.bio)
  if (input.profile_picture) fd.append('profile_picture', input.profile_picture)
  return fd
}

export function getProfile(): Promise<Profile> {
  return api.get<Profile>('/profile')
}

export function getPublicProfile(userId: number | string): Promise<Profile> {
  return api.get<Profile>(`/users/${userId}/profile`)
}

export function updateProfile(input: ProfileInput): Promise<Profile> {
  return api.put<Profile>('/profile', toFormData(input))
}

export function deleteProfile(): Promise<unknown> {
  return api.delete('/profile')
}
