import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { paths } from '@/config/routes'
import { useAuthStore } from '@/stores/auth-store'
import { login } from './api'

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: login,
    networkMode: 'online',
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken)
      navigate(paths.home, { replace: true })
    },
    onError: () => toast.error('Login failed. Check your email and password.'),
  })
}
