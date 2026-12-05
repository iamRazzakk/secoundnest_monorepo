import { api } from '@/lib/api-client'
import type { AuthUser } from '@/stores/auth-store'
import type { LoginInput } from './schemas'

export interface LoginResponse {
  user: AuthUser
  accessToken: string
}

export function login(input: LoginInput) {
  return api.post('auth/login', { json: input }).json<LoginResponse>()
}
