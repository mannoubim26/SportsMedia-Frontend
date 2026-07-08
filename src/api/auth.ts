import { api } from './client'
import type { AuthResponse } from './types'

interface RegisterInput {
  name: string
  age: number
  email: string
  password: string
}

export function register(data: RegisterInput): Promise<AuthResponse> {
  return api.post<AuthResponse>('/auth/register', data)
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return api.post<AuthResponse>('/auth/login', { email, password })
}

export function logout(): Promise<unknown> {
  return api.post('/auth/logout')
}
