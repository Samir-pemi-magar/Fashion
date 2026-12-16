import { useQuery } from "@tanstack/react-query"

async function fetchSearch(q: string) {
  if (!q.trim()) return []
  const res = await fetch(`/api/products/search?q=${encodeURIComponent(q)}`)
  if (!res.ok) throw new Error("Search failed")
  return res.json()
}

export function useSearch(query: string) {
  return useQuery({
    queryKey: ["search", query],
    queryFn: () => fetchSearch(query),
    enabled: query.trim().length >= 2,   // don't fire on every keystroke
    staleTime: 1000 * 30,
  })
}