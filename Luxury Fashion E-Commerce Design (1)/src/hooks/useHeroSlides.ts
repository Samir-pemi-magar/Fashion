import { useQuery } from '@tanstack/react-query'
import { heroService } from '../services/heroService'

export interface HeroSlide {
  id: string
  type: 'image' | 'video'
  url: string
  posterUrl?: string | null
  sortOrder: number
  isActive: boolean
}

export const heroKeys = {
  all: ['hero-slides'] as const,
}

/** Active hero slides (images + videos) in the order set in the admin panel */
export function useHeroSlides() {
  return useQuery<HeroSlide[]>({
    queryKey: heroKeys.all,
    queryFn: () => heroService.getAll(),
    staleTime: 1000 * 60,
    retry: 1,
  })
}
