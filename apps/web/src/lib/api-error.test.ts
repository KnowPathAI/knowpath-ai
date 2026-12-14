import type { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { ApiError, toApiError } from './api-error'

function axiosError(response?: { status: number; data: unknown }): AxiosError {
  return { message: 'Request failed', response } as unknown as AxiosError
}

describe('toApiError', () => {
  it('maps a problem+json body to status, title, detail and field errors', () => {
    const error = toApiError(
      axiosError({
        status: 400,
        data: { title: 'Bad Request', detail: 'Invalid request fields', errors: ['name: must not be blank'] },
      }),
    )

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Invalid request fields')
    expect(error.status).toBe(400)
    expect(error.title).toBe('Bad Request')
    expect(error.fieldErrors).toEqual(['name: must not be blank'])
    expect(error.isNetworkError).toBe(false)
  })

  it('flags a missing response as a network error', () => {
    const error = toApiError(axiosError())

    expect(error.isNetworkError).toBe(true)
    expect(error.status).toBeUndefined()
  })
})
