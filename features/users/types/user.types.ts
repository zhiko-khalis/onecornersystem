export type UserRole = 'ADMIN' | 'EMPLOYEE' | 'HIGH_EMPLOYEE'

export interface AppUser {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  createdAt: string
}

export interface UserFormData {
  name: string
  email: string
  password: string
  role: UserRole
}

export type UserFormErrors = Partial<Record<keyof UserFormData, string>>

/** Role badges for user management UI */
export const ROLE_PERMISSIONS: Record<UserRole, { label: string; color: string }> = {
  ADMIN: {
    label: 'Admin',
    color: 'bg-primary/20 text-primary border-primary/30',
  },
  EMPLOYEE: {
    label: 'Employee',
    color: 'bg-primary/10 text-gold-light border-primary/25',
  },
  HIGH_EMPLOYEE: {
    label: 'High Employee',
    color: 'bg-orange-500/15 text-primary border-primary/35',
  },
}
