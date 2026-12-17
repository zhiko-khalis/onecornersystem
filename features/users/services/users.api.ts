import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import type { AppUser, UserFormData, UserRole } from '../types/user.types'

export type UpdateUserPayload = {
  name?: string
  email?: string
  password?: string
  role?: UserRole
  isActive?: boolean
}

export const usersApi = {
  getUsers: async (): Promise<AppUser[]> => {
    const res = await apiClient.get<AppUser[]>(API_ENDPOINTS.users.list)
    return res.data
  },

  createUser: async (data: UserFormData): Promise<AppUser> => {
    const res = await apiClient.post<AppUser>(API_ENDPOINTS.users.create, data)
    return res.data
  },

  updateUser: async (id: string, data: UpdateUserPayload): Promise<AppUser> => {
    const res = await apiClient.put<AppUser>(API_ENDPOINTS.users.update(id), data)
    return res.data
  },
}
