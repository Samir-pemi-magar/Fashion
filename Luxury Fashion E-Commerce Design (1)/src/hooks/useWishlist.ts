import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { wishlistService } from '../services/wishlistService'

export const wishlistKeys = {
  all: ['wishlist'] as const,
}

/**
 * Fetch the user's wishlist.
 * Use the returned `data` length to drive the wishlist count badge in Header.
 */
export function useWishlist() {
  return useQuery({
    queryKey: wishlistKeys.all,
    queryFn: () => wishlistService.getWishlist(),
  })
}

/**
 * Add a product to the wishlist.
 *
 * Usage in ProductCard / ProductModal:
 *   const { mutate: addToWishlist } = useAddToWishlist()
 *   addToWishlist(product.id.toString())
 */
export function useAddToWishlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (productId: string) => wishlistService.add(productId),
    onSuccess: () => qc.invalidateQueries({ queryKey: wishlistKeys.all }),
  })
}

/**
 * Remove an item from the wishlist by its wishlist-entry id (not product id).
 *
 * Usage:
 *   const { mutate: removeFromWishlist } = useRemoveFromWishlist()
 *   removeFromWishlist(wishlistEntryId)
 */
export function useRemoveFromWishlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => wishlistService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: wishlistKeys.all }),
  })
}
