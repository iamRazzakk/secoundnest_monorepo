import { HTTPError } from 'ky'

/** Readable message for a failed request: the server's message when it sent one. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Try again.') {
  if (error instanceof HTTPError) {
    const data: unknown = error.data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }
  return fallback
}

export const isNotFound = (error: unknown) =>
  error instanceof HTTPError && error.response.status === 404
