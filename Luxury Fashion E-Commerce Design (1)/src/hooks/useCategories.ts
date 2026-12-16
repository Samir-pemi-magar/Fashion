import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoriesService } from '../services/categoriesService'

export const categoryKeys = {
  all: ['categories'] as const,
}

/** Fetch all categories — replaces the hardcoded CATEGORIES array in CategoriesSection */
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => categoriesService.getAll(),
    staleTime: 1000 * 60 * 10, // categories change rarely; cache for 10 min
  })
}

/** Admin: create a category */
export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { name: string; slug: string; image?: string }) =>
      categoriesService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.all }),
  })
}

/** Admin: update a category (e.g. change its image) */
export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Partial<{ name: string; slug: string; image: string }>
    }) => categoriesService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.all }),
  })
}

/** Admin: delete a category */
export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => categoriesService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.all }),
  })
}