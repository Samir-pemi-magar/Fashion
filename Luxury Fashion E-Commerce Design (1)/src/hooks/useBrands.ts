import { useQuery } from '@tanstack/react-query'
import { brandsService } from '../services/brandsService'

export const brandKeys = {
  all: ['brands'] as const,
}

export interface Brand {
  id: string
  name: string
  slug: string
  logo?: string | null
  _count?: { products: number }
}

/** Fetch all brands — used by the home strip and the shop filter */
export function useBrands() {
  return useQuery<Brand[]>({
    queryKey: brandKeys.all,
    queryFn: () => brandsService.getAll(),
    staleTime: 1000 * 30,
  })
}
