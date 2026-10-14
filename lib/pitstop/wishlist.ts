import type { WishlistCategory, WishlistItem } from './types'

export const WISHLIST_PRIORITIES = {
  alta: { label: 'Alta', dot: 'bg-red-600', badge: 'bg-red-50 text-red-600' },
  media: { label: 'Media', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700' },
  baja: { label: 'Baja', dot: 'bg-neutral-500', badge: 'bg-neutral-100 text-neutral-500' },
} as const

export function normalizeWishlistLink(value: string): string | undefined {
  const input = value.trim()
  if (!input) return undefined
  const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`
  if (/^[a-z][a-z\d+.-]*:/i.test(input) && !/^https?:\/\//i.test(input)) {
    throw new Error('Usá un enlace HTTP o HTTPS válido')
  }
  try {
    const url = new URL(candidate)
    if (!url.hostname.includes('.') || /\s/.test(input) || url.username || url.password) throw new Error()
    return url.href
  } catch {
    throw new Error('Ingresá un enlace válido, por ejemplo tienda.com/producto')
  }
}

export function categoryNameError(categories: WishlistCategory[], vehicleId: string, name: string, id?: string): string | undefined {
  const normalized = name.trim().toLocaleLowerCase('es-AR')
  if (!normalized) return 'Ingresá un nombre para la categoría'
  if (normalized === 'sin categoría' || categories.some((category) => category.vehicleId === vehicleId && category.id !== id && category.name.trim().toLocaleLowerCase('es-AR') === normalized)) {
    return 'Ya existe una categoría con ese nombre'
  }
}

export function sortedVehicleWishes(items: WishlistItem[], vehicleId: string): WishlistItem[] {
  const rank = { alta: 0, media: 1, baja: 2 }
  return items.map((item, index) => ({ item, index }))
    .filter(({ item }) => item.vehicleId === vehicleId)
    .sort((a, b) => Number(a.item.bought) - Number(b.item.bought) || rank[a.item.priority] - rank[b.item.priority] || b.index - a.index)
    .map(({ item }) => item)
}

export function uncategorizeWishes(items: WishlistItem[], categoryId: string): WishlistItem[] {
  return items.map((item) => item.categoryId === categoryId ? { ...item, categoryId: undefined } : item)
}

export function editWish(items: WishlistItem[], id: string, patch: Partial<Pick<WishlistItem, 'name' | 'price' | 'note' | 'priority' | 'categoryId' | 'link'>>): WishlistItem[] {
  return items.map((item) => item.id === id ? { ...item, ...patch } : item)
}
