import { api } from '@/lib/api-client'
import type { Garage } from './types'

export const fetchGarages = () => api.get('admin/garages').json<Garage[]>()
