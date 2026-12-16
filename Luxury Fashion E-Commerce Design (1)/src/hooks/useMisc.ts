import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { newsletterService } from '../services/newsletterService'
import { addressService } from '../services/addressService'
import { uploadService } from '../services/uploadService'
import { adminService } from '../services/adminService'

// ─────────────────────────────────────────────
// Newsletter
// ─────────────────────────────────────────────

/**
 * Subscribe to the newsletter.
 * Wire into Newsletter.tsx's handleSubmit instead of the current no-op.
 *
 * Usage:
 *   const { mutate: subscribe, isPending } = useNewsletterSubscribe()
 *   subscribe(email)
 */
export function useNewsletterSubscribe() {
  return useMutation({
    mutationFn: (email: string) => newsletterService.subscribe(email),
  })
}

// ─────────────────────────────────────────────
// Addresses
// ─────────────────────────────────────────────

export const addressKeys = { all: ['addresses'] as const }

/** Fetch saved addresses — used in checkout flow to pre-fill CartSidebar address picker */
export function useAddresses() {
  return useQuery({
    queryKey: addressKeys.all,
    queryFn: () => addressService.getAll(),
    enabled: !!localStorage.getItem('token'),  // 👈 add this
  })
}

/** Save a new address */
export function useCreateAddress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      fullName: string
      line1: string
      line2?: string
      city: string
      country: string
      postalCode: string
      isDefault?: boolean
    }) => addressService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: addressKeys.all }),
  })
}

/** Delete an address */
export function useDeleteAddress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => addressService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: addressKeys.all }),
  })
}

// ─────────────────────────────────────────────
// Upload
// ─────────────────────────────────────────────

/**
 * Upload an image file (returns the URL from the server).
 * Use in admin product creation forms.
 *
 * Usage:
 *   const { mutate: uploadImage, data: imageUrl } = useUploadImage()
 *   uploadImage(file)
 */
export function useUploadImage() {
  return useMutation({
    mutationFn: (file: File) => uploadService.uploadImage(file),
  })
}

// ─────────────────────────────────────────────
// Admin
// ─────────────────────────────────────────────

export const adminKeys = {
  stats: ['admin', 'stats'] as const,
  users: ['admin', 'users'] as const,
  inventory: ['admin', 'inventory'] as const,
  orders: (status?: string) => ['admin', 'orders', status] as const,
}

export function useAdminStats() {
  return useQuery({ queryKey: adminKeys.stats, queryFn: () => adminService.getStats() })
}

export function useAdminUsers() {
  return useQuery({ queryKey: adminKeys.users, queryFn: () => adminService.getUsers() })
}

export function useUpdateUserRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      adminService.updateUserRole(id, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.users }),
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminService.deleteUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.users }),
  })
}

export function useAdminInventory() {
  return useQuery({
    queryKey: adminKeys.inventory,
    queryFn: () => adminService.getInventory(),
  })
}

export function useUpdateStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stock }: { id: string; stock: number }) =>
      adminService.updateStock(id, stock),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.inventory }),
  })
}

export function useAdminOrders(status?: string) {
  return useQuery({
    queryKey: adminKeys.orders(status),
    queryFn: () => adminService.getAllOrders(status),
  })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminService.updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.orders() }),
  })
}
