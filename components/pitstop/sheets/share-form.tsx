'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput } from '../form'
import { PillButton } from '../primitives'
import { X } from 'lucide-react'

export function ShareForm({
  vehicleId,
  onClose,
}: {
  vehicleId: string
  onClose: () => void
}) {
  const { vehicles, sharedUsers, addShared, removeShared } = useStore()
  const vehicle = vehicles.find((v) => v.id === vehicleId)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const people = sharedUsers.filter((s) => s.vehicleId === vehicleId)

  const submit = () => {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    if (!valid) return setError('Ingresá un email válido')
    addShared({
      vehicleId,
      name: email.split('@')[0].replace(/\./g, ' '),
      email: email.trim(),
      role: 'Colaborador',
    })
    setEmail('')
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Compartir vehículo"
      description={vehicle ? `Invitá a alguien a gestionar el ${vehicle.brand} ${vehicle.model}` : undefined}
      footer={
        <PillButton type="button" onClick={submit} className="w-full">
          Invitar
        </PillButton>
      }
    >
      <div className="space-y-4">
        <Field label="Email de la persona" error={error}>
          <TextInput
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            placeholder="nombre@email.com"
            type="email"
          />
        </Field>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Con acceso ({people.length})
          </p>
          {people.length === 0 ? (
            <p className="rounded-[14px] bg-neutral-100 p-4 text-sm text-neutral-500">
              Todavía nadie tiene acceso a este vehículo.
            </p>
          ) : (
            <div className="space-y-2">
              {people.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-[14px] border border-neutral-200 bg-card p-3"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-100 font-display text-sm font-bold text-neutral-700">
                    {s.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium capitalize text-foreground">{s.name}</p>
                    <p className="truncate text-xs text-neutral-500">{s.email} · {s.role}</p>
                  </div>
                  <button
                    onClick={() => removeShared(s.id)}
                    aria-label={`Quitar acceso a ${s.name}`}
                    className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-red-600"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  )
}
