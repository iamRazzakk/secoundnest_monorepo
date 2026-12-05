'use client'

import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import type { ActionResult } from '@/types/portal'

/**
 * TanStack mutation around a Server Action that returns ActionResult. Turns `{ ok: false }`
 * into a thrown Error so onError/isError work, and refuses early when the phone is offline (M12).
 */
export function useActionMutation<TVars, TData>(
  action: (vars: TVars) => Promise<ActionResult<TData>>,
  options?: Omit<UseMutationOptions<TData, Error, TVars>, 'mutationFn'>,
) {
  return useMutation<TData, Error, TVars>({
    ...options,
    mutationFn: async (vars) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error("You're offline. Connect to the internet and try again.")
      }
      const result = await action(vars)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
  })
}
