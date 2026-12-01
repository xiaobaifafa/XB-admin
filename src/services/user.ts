import { request } from 'umi'
import { authStorageKey } from '@/default'
// import { apiContentType } from '@/default'

export async function userInfo(options?: Record<string, any>) {
  return request<API.User.InfoResult>('/api/v1/user/info', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function logout(options?: Record<string, any>) {
  try {
    return await request<API.User.LogoutResult>('/api/v1/passport/auth/logout', {
      method: 'POST',
      ...(options || {}),
    })
  } finally {
    // Always clear this browser's credentials, even if the revocation request fails.
    window.sessionStorage.removeItem(authStorageKey)
  }
}
