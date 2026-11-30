import { request } from 'umi'
import { authStorageKey } from '@/default'
// import { apiContentType } from '@/default'

export async function userInfo(options?: Record<string, any>) {
  return request<API.User.InfoResult>('/api/v1/user/info', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function logout(_options?: Record<string, any>) {
  // XBoard does not expose a V1 logout route; clear this browser session token.
  window.sessionStorage.removeItem(authStorageKey)
  return { data: true } as API.User.LogoutResult
}
