import { DEMO_ACCOUNTS } from '../accounts'
import { badRequest, type MockRoute } from '../router'

export const routes: MockRoute[] = [
  {
    method: 'POST',
    path: 'auth/login',
    handler: async ({ body }) => {
      const { email, password } = await body<{ email: string; password: string }>()
      const account = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === password)
      if (!account) return badRequest('Invalid credentials')
      return { user: account.user, accessToken: `mock.${account.user.id}` }
    },
  },
]
