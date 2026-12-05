import { useQuery } from '@tanstack/react-query'
import { fetchGarages } from './api'

export const garageKeys = { all: ['admin', 'garages'] as const }

export const useGarages = () => useQuery({ queryKey: garageKeys.all, queryFn: fetchGarages })
