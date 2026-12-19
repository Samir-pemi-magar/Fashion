import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsService } from '../services/productsService'

export const productKeys = {
  all: ['products'] as const,
  filtered: (params?: Record<string, unknown>) => ['products', params] as const,
  detail: (slug: string) => ['products', 'detail', slug] as const,
}

/** Fetch all products with optional filters (category, isNew, isFeatured, sale) */
export function useProducts(params?: {
  category?: string
  brand?: string
  isNew?: boolean
  isFeatured?: boolean
  sale?: boolean
  q?: string
}) {
  return useQuery({
    queryKey: productKeys.filtered(params),
    queryFn: () => productsService.getAll(params),
  })
}

/** Fetch a single product by slug — used in ProductModal if you switch to slug-based routing */
export function useProduct(slug: string) {
  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: () => productsService.getBySlug(slug),
    enabled: !!slug,
  })
}

/** Sale products — convenience hook for SaleStrip */
export function useSaleProducts() {
  return useProducts({ sale: true })
}

/** New arrival products */
export function useNewProducts() {
  return useProducts({ isNew: true })
}

/** Featured products */
export function useFeaturedProducts() {
  return useProducts({ isFeatured: true })
}

/** Admin: create product (multipart/form-data) */
export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData: FormData) => productsService.create(formData),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  })
}

/** Admin: update product */
export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      productsService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  })
}

/** Admin: delete product */
export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => productsService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  })
}
