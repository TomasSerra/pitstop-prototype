'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput } from '../form'
import { PillButton } from '../primitives'
import { formatKm } from '@/lib/pitstop/helpers'

export function UpdateKmForm({
  vehicleId,
  onClose,
}: {
  vehicleId: string
  onClose: () => void
}) {
  const { vehicles, updateVehicle } = useStore()
  const vehicle = vehicles.find((v) => v.id === vehicleId)
  const [value, setValue] = useState(vehicle ? String(vehicle.mileage) : '')
  const [error, setError] = useState('')

  if (!vehicle) return null

  const submit = () => {
    const n = Number(value)
    if (!value.trim() || isNaN(n)) return setError('Ingresá un valor válido')
    if (n < vehicle.mileage)
      return setError(`No puede ser menor a ${formatKm(vehicle.mileage)} km`)
    updateVehicle(vehicleId, { mileage: n })
    onClose()
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Actualizar kilometraje"
      description={`${vehicle.brand} ${vehicle.model} · actualmente ${formatKm(vehicle.mileage)} km`}
      footer={
        <PillButton type="button" onClick={submit} className="w-full">
          Actualizar
        </PillButton>
      }
    >
      <Field label="Kilometraje actual" error={error}>
        <TextInput
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError('')
          }}
          inputMode="numeric"
          autoFocus
          className="font-mono text-lg tabular-nums"
        />
      </Field>
    </BottomSheet>
  )
}
