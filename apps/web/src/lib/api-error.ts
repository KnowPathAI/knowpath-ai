import type { AxiosError } from 'axios'
import { toast } from 'sonner'

/** Parses the RFC 7807 problem+json both backends return (see docs/api). */
export class ApiError extends Error {
  status?: number
  title?: string
  fieldErrors?: string[]
  isNetworkError = false

  constructor(
    message: string,
    opts: Partial<Pick<ApiError, 'status' | 'title' | 'fieldErrors' | 'isNetworkError'>> = {},
  ) {
    super(message)
    this.name = 'ApiError'
    Object.assign(this, opts)
  }
}

export function toApiError(error: AxiosError): ApiError {
  if (!error.response) {
    return new ApiError('Network error — is the API reachable?', { isNetworkError: true })
  }
  const body = error.response.data as { title?: string; detail?: string; errors?: string[] } | undefined
  return new ApiError(body?.detail ?? body?.title ?? error.message, {
    status: error.response.status,
    title: body?.title,
    fieldErrors: body?.errors,
    isNetworkError: false,
  })
}

export function toastApiError(error: unknown) {
  const message = error instanceof ApiError ? error.message : 'Unexpected error'
  toast.error(message)
}
