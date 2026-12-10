import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/lib/env'
import { toApiError } from '@/lib/api-error'
import { tokenStore } from './token-store'

export const SKIP_AUTH_HEADER = 'X-Skip-Auth'

export const axiosClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

axiosClient.interceptors.request.use((config) => {
  if (!config.headers[SKIP_AUTH_HEADER] && tokenStore.accessToken) {
    config.headers.Authorization = `Bearer ${tokenStore.accessToken}`
  }
  delete config.headers[SKIP_AUTH_HEADER]
  return config
})

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshRequest: Promise<string> | null = null

function getSharedRefreshRequest(): Promise<string> {
  if (!refreshRequest) {
    refreshRequest = axios
      .post(
        `${env.apiUrl}/api/auth/refresh`,
        { refreshToken: tokenStore.refreshToken },
        { headers: { [SKIP_AUTH_HEADER]: 'true' } },
      )
      .then(({ data }) => {
        tokenStore.set({ accessToken: data.accessToken, refreshToken: data.refreshToken })
        return data.accessToken as string
      })
      .finally(() => {
        refreshRequest = null
      })
  }
  return refreshRequest
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    const isAuthEndpoint = config?.url?.startsWith('/api/auth')

    if (error.response?.status !== 401 || isAuthEndpoint || !config || config._retry) {
      return Promise.reject(toApiError(error))
    }
    if (!tokenStore.refreshToken) {
      tokenStore.clear()
      return Promise.reject(toApiError(error))
    }

    config._retry = true
    try {
      const accessToken = await getSharedRefreshRequest()
      config.headers.Authorization = `Bearer ${accessToken}`
      return axiosClient(config)
    } catch {
      tokenStore.clear()
      return Promise.reject(toApiError(error))
    }
  },
)
