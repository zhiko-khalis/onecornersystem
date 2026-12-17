import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query'
import { usersApi, type UpdateUserPayload } from './users.api'
import { QUERY_KEYS } from '@/constants/query-keys'
import type { AppUser, UserFormData } from '../types/user.types'

type UpdateMutationInput = { id: string; data: UpdateUserPayload }

export const usersQueryClient = {
  useUsers: (): UseQueryResult<AppUser[]> =>
    useQuery({
      queryKey: QUERY_KEYS.users.list,
      queryFn: usersApi.getUsers,
    }),

  useCreateUser: (): UseMutationResult<AppUser, Error, UserFormData> => {
    const qc = useQueryClient()
    return useMutation({
      mutationFn: usersApi.createUser,
      onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.users.list }),
    })
  },

  useUpdateUser: (): UseMutationResult<AppUser, Error, UpdateMutationInput> => {
    const qc = useQueryClient()
    return useMutation({
      mutationFn: ({ id, data }) => usersApi.updateUser(id, data),
      onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.users.list }),
    })
  },
}
