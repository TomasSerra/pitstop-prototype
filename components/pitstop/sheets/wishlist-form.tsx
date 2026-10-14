'use client'

import { useId, useState } from 'react'
import { Select as PrioritySelect } from '@base-ui/react/select'
import { Check, ChevronDown } from 'lucide-react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput, TextArea, Select, inputBase } from '../form'
import { PillButton } from '../primitives'
import { cn } from '@/lib/utils'
import { normalizeWishlistLink, WISHLIST_PRIORITIES } from '@/lib/pitstop/wishlist'
import type { WishlistItem } from '@/lib/pitstop/types'

export function WishlistForm({ vehicleId, categoryId, itemId, onClose }: {
  vehicleId: string
  categoryId?: string
  itemId?: string
  onClose: () => void
}) {
  const { addWishlist, updateWishlist, wishlist, wishlistCategories } = useStore()
  const existing = wishlist.find((item) => item.id === itemId && item.vehicleId === vehicleId)
  const categories = wishlistCategories.filter((category) => category.vehicleId === vehicleId)
  const priorityId = useId()
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    price: existing?.price?.toString() ?? '',
    priority: existing?.priority ?? 'media' as WishlistItem['priority'],
    note: existing?.note ?? '',
    categoryId: existing?.categoryId ?? categoryId ?? '',
    link: existing?.link ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = () => {
    const nextErrors: Record<string, string> = {}
    if (!form.name.trim()) nextErrors.name = 'Ingresá un nombre'
    const price = form.price.trim() ? Number(form.price) : undefined
    if (price !== undefined && (!Number.isFinite(price) || price < 0)) nextErrors.price = 'Ingresá un precio válido, mayor o igual a cero'
    let link: string | undefined
    try { link = normalizeWishlistLink(form.link) } catch (error) {
      nextErrors.link = (error as Error).message
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const item = {
      name: form.name.trim(), price, priority: form.priority,
      note: form.note.trim() || undefined, link,
      categoryId: categories.some((category) => category.id === form.categoryId) ? form.categoryId : undefined,
    }
    if (existing) updateWishlist(existing.id, item)
    else addWishlist({ ...item, vehicleId })
    onClose()
  }

  return (
    <BottomSheet open onClose={onClose} title={existing ? 'Editar deseo' : 'Agregar deseo'}
      description="Una mejora, accesorio o repuesto para tu vehículo"
      footer={<PillButton type="submit" form="wishlist-form" className="w-full">{existing ? 'Guardar cambios' : 'Agregar a la lista'}</PillButton>}
    >
      <form id="wishlist-form" onSubmit={(event) => { event.preventDefault(); submit() }} className="space-y-4" noValidate>
        <Field label="Nombre" error={errors.name}>
          <TextInput value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); setErrors({ ...errors, name: '' }) }} placeholder="Llantas deportivas rodado 17" autoFocus aria-invalid={!!errors.name} />
        </Field>
        <Field label="Categoría">
          <Select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>
            <option value="">Sin categoría</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Precio estimado (opcional)" error={errors.price}>
            <TextInput value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="95000" inputMode="decimal" aria-invalid={!!errors.price} />
          </Field>
          <div>
            <label id={priorityId} className="mb-1.5 block text-sm font-medium text-neutral-700">Prioridad</label>
            <PrioritySelect.Root value={form.priority} onValueChange={(value) => { if (value) setForm({ ...form, priority: value }) }}>
              <PrioritySelect.Trigger aria-labelledby={priorityId} className={cn(inputBase, 'flex h-12 items-center justify-between gap-2')}>
                <PrioritySelect.Value>
                  <span className="flex items-center gap-2"><span aria-hidden className={cn('size-2.5 rounded-full', WISHLIST_PRIORITIES[form.priority].dot)} />{WISHLIST_PRIORITIES[form.priority].label}</span>
                </PrioritySelect.Value>
                <PrioritySelect.Icon><ChevronDown className="size-4 text-neutral-400" /></PrioritySelect.Icon>
              </PrioritySelect.Trigger>
              <PrioritySelect.Portal>
                <PrioritySelect.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-[80]">
                  <PrioritySelect.Popup className="min-w-[var(--anchor-width)] overflow-hidden rounded-[14px] border border-neutral-200 bg-card p-1 shadow-lg">
                    <PrioritySelect.List>
                      {(Object.keys(WISHLIST_PRIORITIES) as WishlistItem['priority'][]).map((priority) => (
                        <PrioritySelect.Item key={priority} value={priority} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-neutral-100">
                          <PrioritySelect.ItemText><span className="flex items-center gap-2"><span aria-hidden className={cn('size-2.5 rounded-full', WISHLIST_PRIORITIES[priority].dot)} />{WISHLIST_PRIORITIES[priority].label}</span></PrioritySelect.ItemText>
                          <PrioritySelect.ItemIndicator className="ml-auto"><Check className="size-4" /></PrioritySelect.ItemIndicator>
                        </PrioritySelect.Item>
                      ))}
                    </PrioritySelect.List>
                  </PrioritySelect.Popup>
                </PrioritySelect.Positioner>
              </PrioritySelect.Portal>
            </PrioritySelect.Root>
          </div>
        </div>
        <Field label="Enlace (opcional)" error={errors.link} hint="Podés pegar el enlace del producto o una referencia.">
          <TextInput value={form.link} onChange={(event) => { setForm({ ...form, link: event.target.value }); setErrors({ ...errors, link: '' }) }} placeholder="tienda.com/producto" inputMode="url" autoCapitalize="none" autoCorrect="off" aria-invalid={!!errors.link} />
        </Field>
        <Field label="Nota (opcional)">
          <TextArea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Modelo negro mate" />
        </Field>
      </form>
    </BottomSheet>
  )
}
