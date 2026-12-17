import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import type { AuthUser, LoginFormData } from '../types/auth.types'

export const authApi = {
  login: async (data: LoginFormData): Promise<AuthUser> => {
    const res = await apiClient.post<AuthUser>(API_ENDPOINTS.auth.login, data)
    return res.data
  },
}
