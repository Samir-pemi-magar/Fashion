/**
 * useLookbook.ts
 *
 * Fixes applied
 * ─────────────
 * 1. "Cannot redeclare block-scoped variable 'lookbookKeys'" — merged into a single query-key factory.
 * 2. "Property 'getById' does not exist" — added getById to lookbookApi.
 * 3. Wrapped everything in a proper ES module.
 * 4. Added missing `useCreateLookbook` mutation hook requested by AdminPage.tsx.
 * 5. Added missing `useDeleteLookbook` hook to resolve AdminPage import crash.
 * 6. Added missing `useUpdateLookbook` hook to complete administrative capabilities.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// ─── API layer ───────────────────────────────────────────────────────────────

const BASE = '/api/lookbook'

const lookbookApi = {
  getAll: async () => {
    const res = await fetch(BASE)
    if (!res.ok) throw new Error('Failed to fetch lookbooks')
    return res.json()
  },

  getById: async (id: string) => {
    const res = await fetch(`${BASE}/${id}`)
    if (!res.ok) throw new Error('Failed to fetch lookbook')
    return res.json()
  },

  create: async (data: {
    title: string
    season: string
    image: string
    orderIndex?: number
  }) => {
    const res = await fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to create lookbook')
    return res.json()
  },

  update: async (
    id: string,
    data: Partial<{ title: string; season: string; image: string; orderIndex: number }>,
  ) => {
    const res = await fetch(`${BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to update lookbook')
    return res.json()
  },

  delete: async (id: string) => {
    const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete lookbook')
    return res.json()
  },
}

// ─── Query key factory ───────────────────────────────────────────────────────

const lookbookKeys = {
  all: ['lookbooks'] as const,
  detail: (id: string | undefined) => ['lookbooks', id] as const,
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

/** Fetch all lookbooks (used by the Lookbook carousel and LookbookPage). */
export function useLookbook() {
  return useQuery({
    queryKey: lookbookKeys.all,
    queryFn: lookbookApi.getAll,
  })
}

/** Fetch a single lookbook by id (used by LookbookDetailPage). */
export function useLookbookDetail(id: string | undefined) {
  return useQuery({
    queryKey: lookbookKeys.detail(id),
    queryFn: () => lookbookApi.getById(id!),
    enabled: !!id,
  })
}

/** * Create a new lookbook (used by AdminPage).
 * Automatically invalidates the 'lookbooks' list cache on success.
 */
export function useCreateLookbook() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: lookbookApi.create,
    onSuccess: () => {
      // This forces the lookbook list to refetch so the newly created item shows up immediately
      queryClient.invalidateQueries({ queryKey: lookbookKeys.all })
    },
  })
}

/** * Delete a lookbook by ID (used by AdminPage).
 * Invalidates the cache so the list updates instantly on screen.
 */
export function useDeleteLookbook() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: lookbookApi.delete,
    onSuccess: () => {
      // Refresh the lookbooks list so the deleted item vanishes from the UI
      queryClient.invalidateQueries({ queryKey: lookbookKeys.all })
    },
  })
}

/** * Update an existing lookbook (used by AdminPage).
 * Accepts an object payload combining both the record's `id` and the `data` to alter.
 */
export function useUpdateLookbook() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Partial<{ title: string; season: string; image: string; orderIndex: number }>
    }) => lookbookApi.update(id, data),
    onSuccess: (_, variables) => {
      // Refresh both the collection listing and the specific single-resource cache
      queryClient.invalidateQueries({ queryKey: lookbookKeys.all })
      queryClient.invalidateQueries({ queryKey: lookbookKeys.detail(variables.id) })
    },
  })
}