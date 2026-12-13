import { api } from '@/core/http/client'
import type { Paginated } from '@/shared/types/api'
import type { InviteInput, Member } from '@/shared/types/user'

// Côté OWNER, GET /users est limité par l'API aux membres de sa propre organisation
export const teamApi = {
  list: (search?: string) => api.get<Paginated<Member>>('/users', { params: { limit: 100, search: search || undefined } }),
  invite: (input: InviteInput) => api.post<Member>('/users/invite', input),
  block: (id: string) => api.patch<Member>(`/users/deactivate/${id}`),
  unblock: (id: string) => api.patch<Member>(`/users/activate/${id}`),
  remove: (id: string) => api.delete<{ message: string }>(`/users/${id}`),
}
