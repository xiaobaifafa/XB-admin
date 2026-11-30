import { history, getIntl, getLocale } from 'umi'
import type { RequestConfig } from 'umi'
import { notification } from 'antd'
import { user } from '@/services'
import { loginPath, isNoFetchUserPath, notFoundPath, apiHost, authStorageKey } from '@/default'

const intl = getIntl()
/**
 * @see  https://umijs.org/zh-CN/plugins/plugin-initial-state
 * */
export async function getInitialState(): Promise<{
  currentUser?: API.User.InfoResult
  fetchUserInfo?: () => Promise<API.User.InfoResult>
}> {
  const fetchUserInfo = async () => {
    const currentUser = await user.userInfo()
    return currentUser
  }

  // 如果特殊页面不执行，直接返回函数
  if (!isNoFetchUserPath(history.location.pathname)) {
    const currentUser = await fetchUserInfo()
    return {
      fetchUserInfo,
      currentUser,
    }
  }
  return {
    fetchUserInfo,
  }
}

/**
 * @see https://beta-pro.ant.design/docs/request-cn
 */
export const request: RequestConfig = {
  prefix: apiHost,
  charset: 'utf8',
  credentials: 'include',
  headers: { 'Content-Language': getLocale() },
  requestInterceptors: [
    (url, options) => {
      const authData = window.sessionStorage.getItem(authStorageKey)
      const headers = { ...(options.headers as Record<string, string>) }
      if (authData && url.startsWith('/api/')) {
        headers.Authorization = authData
      }
      return { url, options: { ...options, headers } }
    },
  ],

  errorHandler: async (error: any) => {
    const response = error?.response
    const data = error?.data ?? response?.data ?? {}

    if (!response) {
      notification.error({
        description: intl.formatMessage({ id: 'common.message.request_network_error' }),
        message: intl.formatMessage({ id: 'common.message.reqeust_network_error.desc' }),
      })
      return
    }

    if (response.status === 401) {
      window.sessionStorage.removeItem(authStorageKey)
      history.replace(loginPath)
      return
    }

    if (response.status === 403) {
      history.replace(loginPath)
      return
    }

    const errorMessages: string[] = []
    if (response.status === 422 && data.errors && typeof data.errors === 'object') {
      Object.keys(data.errors).forEach((field) => {
        const messages = data.errors[field]
        if (Array.isArray(messages)) {
          errorMessages.push(...messages)
        } else if (typeof messages === 'string') {
          errorMessages.push(messages)
        }
      })
    }

    if (response.status === 500 && typeof data.message === 'string' && data.message) {
      errorMessages.push(data.message)
    }

    if (errorMessages.length > 0) {
      notification.error({
        description: errorMessages.map((message, index) => <div key={index}>{message}</div>),
        message: intl.formatMessage({ id: 'common.message.request_error' }),
      })
    }
  },
}

export function onRouteChange({ location, matchedRoutes }: { location: any; matchedRoutes: any }) {
  const num = matchedRoutes.length - 1
  if (location.pathname !== matchedRoutes[num].match.url) {
    history.replace(notFoundPath)
  }
}
