const BASE = '/api'

type RequestOptions = {
  method?: string
  body?: unknown
}

class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = opts

  const headers: Record<string, string> = {}
  if (body) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  })

  const data = await res.json()

  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'Something went wrong')
  }

  return data as T
}

// Auth
export const auth = {
  login: (email: string, password: string) =>
    request<{ user: User; has_pin: boolean }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  register: (data: { invite_code: string; email: string; password: string; name: string; pin: string }) =>
    request<User>('/auth/register', { method: 'POST', body: data }),

  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST' }),

  unlock: (pin: string) =>
    request<{ message: string }>('/auth/unlock', { method: 'POST', body: { pin } }),
}

// User
export const user = {
  getProfile: () =>
    request<{ user: User; account_count: number }>('/me'),

  updateProfile: (data: { name?: string; current_password?: string; new_password?: string }) =>
    request<User>('/me', { method: 'PUT', body: data }),

  updatePIN: (data: { current_pin?: string; new_pin: string }) =>
    request<{ message: string }>('/me/pin', { method: 'PUT', body: data }),
}

// TOTP
export const totp = {
  list: () =>
    request<{ accounts: TOTPAccount[] }>('/totp'),

  create: (data: { issuer: string; account_name: string; seed: string; digits?: number; period?: number; algorithm?: string; icon?: string; group_name?: string }) =>
    request<TOTPAccount>('/totp', { method: 'POST', body: data }),

  update: (id: string, data: { issuer?: string; account_name?: string; icon?: string; group_name?: string; sort_order?: number }) =>
    request<TOTPAccount>(`/totp/${id}`, { method: 'PUT', body: data }),

  delete: (id: string) =>
    request<{ message: string }>(`/totp/${id}`, { method: 'DELETE' }),
}

// Admin
export const admin = {
  listUsers: () =>
    request<{ users: AdminUser[] }>('/admin/users'),

  updateUserStatus: (id: string, status: 'active' | 'disabled') =>
    request<{ message: string }>(`/admin/users/${id}/status`, { method: 'PUT', body: { status } }),

  resetUser: (id: string) =>
    request<{ message: string; temp_password: string }>(`/admin/users/${id}/reset`, { method: 'PUT' }),

  deleteUser: (id: string) =>
    request<{ message: string }>(`/admin/users/${id}`, { method: 'DELETE' }),

  updateUserRole: (id: string, role: 'admin' | 'user') =>
    request<{ message: string }>(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),

  createInvite: (expiresInHours?: number) =>
    request<{ invite: Invite; invite_url: string }>('/admin/invites', {
      method: 'POST',
      body: { expires_in_hours: expiresInHours },
    }),

  listInvites: () =>
    request<{ invites: InviteListItem[] }>('/admin/invites'),

  deleteInvite: (id: string) =>
    request<{ message: string }>(`/admin/invites/${id}`, { method: 'DELETE' }),

  getAuditLog: (page: number = 1) =>
    request<{ entries: AuditEntry[]; page: number; total: number }>(`/admin/audit?page=${page}`),
}

// Types
export type User = {
  id: string
  email: string
  name: string
  role: string
  status: string
  created_at: string
  updated_at: string
}

export type TOTPAccount = {
  id: string
  issuer: string
  account_name: string
  seed: string
  digits: number
  period: number
  algorithm: string
  icon: string | null
  group_name: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export type AdminUser = {
  id: string
  email: string
  name: string
  role: string
  status: string
  account_count: number
  created_at: string
}

export type Invite = {
  id: string
  code: string
  expires_at: string | null
  created_at: string
}

export type InviteListItem = Invite & {
  used_at: string | null
  created_by_name: string
  used_by_name: string | null
}

export type AuditEntry = {
  id: string
  action: string
  target_id: string | null
  details: Record<string, string> | null
  created_at: string
  admin_name: string
  target_name: string | null
}
