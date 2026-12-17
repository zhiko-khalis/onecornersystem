import type { UserRole } from '@/features/users/types/user.types'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface LoginFormData {
  email: string
  password: string
}
