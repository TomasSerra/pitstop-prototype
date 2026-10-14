'use client'

import { Menu } from '@base-ui/react/menu'
import { ChevronDown, FolderPlus, Heart, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import { useStore } from './store'
import { EmptyState, PillButton } from './primitives'
import { WishlistRow } from './cards'
import { sortedVehicleWishes } from '@/lib/pitstop/wishlist'
import type { WishlistItem } from '@/lib/pitstop/types'

export function WishlistPanel({ vehicleId }: { vehicleId: string }) {
  const { wishlist, wishlistCategories, openSheet, toggleWishlist } = useStore()
  const wishes = sortedVehicleWishes(wishlist, vehicleId)
  const categories = wishlistCategories.filter((category) => category.vehicleId === vehicleId)
  const unassigned = wishes.filter((wish) => !categories.some((category) => category.id === wish.categoryId))
  const groups = [
    ...categories.map((category) => ({ ...category, items: wishes.filter((wish) => wish.categoryId === category.id) })),
    ...(unassigned.length ? [{ id: '', name: 'Sin categoría', vehicleId, items: unassigned }] : []),
  ]
  const row = (wish: WishlistItem) => <WishlistRow key={wish.id} item={wish}
    onToggle={() => toggleWishlist(wish.id)}
    onEdit={() => openSheet({ type: 'edit-wishlist', itemId: wish.id })}
    onRemove={() => openSheet({ type: 'confirm-delete-wishlist', itemId: wish.id })}
  />
  const categoryAction = 'grid size-11 shrink-0 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-wrap gap-2">
          <PillButton variant="secondary" className="min-h-11" onClick={() => openSheet({ type: 'wishlist-category', vehicleId })}><FolderPlus className="size-4" /> Categoría</PillButton>
          <PillButton className="min-h-11" onClick={() => openSheet({ type: 'add-wishlist', vehicleId })}><Plus className="size-4" /> Agregar deseo</PillButton>
        </div>
      </div>
      {!groups.length ? <EmptyState icon={Heart} title="Tu próxima mejora empieza acá" subtitle="Guardá accesorios, repuestos o ideas para tu vehículo. Podés agruparlos en categorías y decidir qué va primero." /> : null}
      {groups.map((group) => {
        const pending = group.items.filter((wish) => !wish.bought)
        const completed = group.items.filter((wish) => wish.bought)
        return (
          <div key={`${vehicleId}-${group.id}`} className="relative border-t border-neutral-200 pt-3">
            <details open className="group/category">
              <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 [&::-webkit-details-marker]:hidden ${group.id ? 'pr-12' : ''}`}>
                <ChevronDown className="size-4 shrink-0 text-neutral-500 transition-transform group-open/category:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                <h3 className="min-w-0 flex-1 break-words font-display text-base font-bold text-foreground">{group.name} <span className="whitespace-nowrap font-sans text-sm font-medium text-neutral-500">({pending.length})</span></h3>
              </summary>
              <div className="space-y-3 pt-2">
                {pending.length ? <ul className="space-y-2.5">{pending.map(row)}</ul> : <p className="px-3 py-2 text-sm text-neutral-500">{completed.length ? 'No quedan deseos pendientes en esta categoría.' : 'Todavía no hay deseos en esta categoría.'}</p>}
                {completed.length ? <div className="space-y-2.5 border-t border-neutral-200 pt-4">
                  <h4 className="px-1 text-sm font-semibold text-neutral-500">Completados · {completed.length}</h4>
                  <ul className="space-y-2.5">{completed.map(row)}</ul>
                </div> : null}
              </div>
            </details>
            {group.id ? (
              <div className="absolute right-0 top-3">
                <Menu.Root>
                  <Menu.Trigger className={categoryAction} aria-label={`Opciones de la categoría ${group.name}`} title="Opciones de la categoría">
                    <MoreVertical className="size-5" aria-hidden="true" />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner align="end" sideOffset={4} className="z-[80]">
                      <Menu.Popup className="min-w-40 rounded-[14px] border border-neutral-200 bg-card p-1 shadow-lg">
                        <Menu.Item className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-neutral-100" onClick={() => openSheet({ type: 'wishlist-category', vehicleId, categoryId: group.id })}>
                          <Pencil className="size-4" aria-hidden="true" />Editar
                        </Menu.Item>
                        <Menu.Item className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm text-red-600 outline-none data-[highlighted]:bg-red-50" onClick={() => openSheet({ type: 'confirm-delete-wishlist-category', categoryId: group.id })}>
                          <Trash2 className="size-4" aria-hidden="true" />Eliminar
                        </Menu.Item>
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.Root>
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
