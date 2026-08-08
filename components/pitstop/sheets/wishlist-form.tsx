'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput } from '../form'
import { PillButton } from '../primitives'
import { cn } from '@/lib/utils'
import type { WishlistItem } from '@/lib/pitstop/types'

const PRIORITIES: WishlistItem['priority'][] = ['alta', 'media', 'baja']

export function WishlistForm({
  vehicleId,
  onClose,
}: {
  vehicleId: string
  onClose: () => void
}) {
  const { addWishlist } = useStore()
  const [form, setForm] = useState({
    name: '',
    price: '',
    priority: 'media' as WishlistItem['priority'],
    note: '',
  })
  const [error, setError] = useState('')

  const submit = () => {
    if (!form.name.trim()) return setError('Ingresá un nombre')
    addWishlist({
      vehicleId,
      name: form.name.trim(),
      price: form.price.trim() ? Number(form.price) : undefined,
      priority: form.priority,
      note: form.note.trim() || undefined,
    })
    onClose()
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Agregar deseo"
      description="Una mejora, accesorio o repuesto"
      footer={
        <PillButton type="button" onClick={submit} className="w-full">
          Agregar a la lista
        </PillButton>
      }
    >
      <div className="space-y-4">
        <Field label="Nombre" error={error}>
          <TextInput
            value={form.name}
            onChange={(e) => {
              setForm((f) => ({ ...f, name: e.target.value }))
              setError('')
            }}
            placeholder="Llantas deportivas rodado 17"
            autoFocus
          />
        </Field>

        <Field label="Precio estimado (opcional)">
          <TextInput
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="95000"
            inputMode="numeric"
          />
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-neutral-700">Prioridad</span>
          <div className="grid grid-cols-3 gap-2.5">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setForm((f) => ({ ...f, priority: p }))}
                className={cn(
                  'h-11 rounded-[14px] border text-sm font-semibold capitalize transition-all active:scale-[0.98]',
                  form.priority === p
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-neutral-200 bg-card text-neutral-700',
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <Field label="Nota (opcional)">
          <TextInput
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            placeholder="Modelo negro mate"
          />
        </Field>
      </div>
    </BottomSheet>
  )
}
