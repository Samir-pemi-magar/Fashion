import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersService } from '../services/ordersService'

export const orderKeys = {
  all: ['orders'] as const,
  detail: (id: string) => ['orders', id] as const,
}

/** Fetch the current user's order history */
export function useMyOrders() {
  return useQuery({
    queryKey: orderKeys.all,
    queryFn: () => ordersService.getMyOrders(),
  })
}

/** Fetch a single order by id */
export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => ordersService.getById(id),
    enabled: !!id,
  })
}

/**
 * Place a new order.
 * Call this when the user clicks "Proceed to Checkout" in CartSidebar.
 *
 * Usage:
 *   const { mutate: placeOrder, isPending } = usePlaceOrder()
 *   placeOrder({ addressId, items: cartItems.map(...) })
 */
export function usePlaceOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { addressId: string; items: Record<string, unknown>[]; promoCode?: string }) =>
      ordersService.place(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  })
}

/** Cancel an order */
export function useCancelOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ordersService.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  })
}