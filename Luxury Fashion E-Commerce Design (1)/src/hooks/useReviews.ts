import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewsService } from '../services/reviewsService'

export const reviewKeys = {
  byProduct: (productId: string) => ['reviews', productId] as const,
  featured: (limit: number) => ['reviews', 'featured', limit] as const,
}

/**
 * Fetch reviews for a product.
 * Use this in a product detail page / ProductModal.
 *
 * Usage:
 *   const { data: reviews } = useProductReviews(product.id.toString())
 */
export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: reviewKeys.byProduct(productId),
    queryFn: () => reviewsService.getByProduct(productId),
    enabled: !!productId,
  })
}

/**
 * Fetch site-wide featured reviews for the Testimonials section.
 * Backend prefers manually curated (`featured: true`) reviews, and falls
 * back to the best organic reviews if none have been curated yet.
 *
 * Usage:
 *   const { data: reviews } = useFeaturedReviews(9)
 */
export function useFeaturedReviews(limit = 9) {
  return useQuery({
    queryKey: reviewKeys.featured(limit),
    queryFn: () => reviewsService.getFeatured(limit),
  })
}

/**
 * Submit a review.
 *
 * Usage:
 *   const { mutate: submitReview, isPending } = useCreateReview()
 *   submitReview({ productId, rating: 5, comment: 'Excellent quality.' })
 */
export function useCreateReview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { productId: string; rating: number; comment: string }) =>
      reviewsService.create(data),
    onSuccess: (_data, variables) =>
      qc.invalidateQueries({ queryKey: reviewKeys.byProduct(variables.productId) }),
  })
}

/** Admin: pin/unpin a review to appear in the site-wide Testimonials section */
export function useSetReviewFeatured() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      reviewsService.setFeatured(id, featured),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['reviews', 'featured'] }),
  })
}

/** Admin / owner: delete a review */
export function useDeleteReview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, productId }: { id: string; productId: string }) =>
      reviewsService.delete(id),
    onSuccess: (_data, variables) =>
      qc.invalidateQueries({ queryKey: reviewKeys.byProduct(variables.productId) }),
  })
}