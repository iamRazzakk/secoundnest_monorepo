import { HTTPError } from 'ky'
import type { Customer } from '@/features/customers/types'
import { api } from '@/lib/api-client'

/** Find a returning customer by phone. Resolves to null when there is none. */
export async function lookupCustomer(phone: string): Promise<Customer | null> {
  try {
    return await api.get('customers/lookup', { searchParams: { phone } }).json<Customer>()
  } catch (error) {
    if (error instanceof HTTPError && error.response.status === 404) return null
    throw error
  }
}
