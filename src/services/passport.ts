import { request } from 'umi'
import { apiContentType, authStorageKey } from '@/default'

export async function login(body: API.Passport.LoginParams, options?: Record<string, any>) {
  const result = await request<API.Passport.LoginResult>('/api/v1/passport/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
  if (result?.data?.auth_data) {
    window.sessionStorage.setItem(authStorageKey, result.data.auth_data)
  }
  return result
}

export async function checkAuth(options?: Record<string, any>): Promise<API.Passport.CheckAuthResult | undefined> {
  if (!window.sessionStorage.getItem(authStorageKey)) return undefined
  const result = await request<any>('/api/v1/user/checkLogin', {
    method: 'GET',
    ...(options || {}),
  })
  if (!result?.data?.is_login) {
    window.sessionStorage.removeItem(authStorageKey)
    return undefined
  }
  return {
    data: {
      is_login: Boolean(result.data.is_login),
      is_admin: Boolean(result.data.is_admin),
    },
  }
}
