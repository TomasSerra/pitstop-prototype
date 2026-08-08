'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput } from '../form'
import { PillButton } from '../primitives'

export function PreferencesForm({ onClose }: { onClose: () => void }) {
  const { maintenancePreferences, updateMaintenancePreferences } = useStore()
  const [days, setDays] = useState(
    String(maintenancePreferences.thresholdDays),
  )
  const [kilometers, setKilometers] = useState(
    String(maintenancePreferences.thresholdKm),
  )
  const [error, setError] = useState('')

  const submit = () => {
    if (
      !days.trim() ||
      !kilometers.trim() ||
      Number(days) < 0 ||
      Number(kilometers) < 0
    ) {
      setError('Ingresá valores iguales o mayores a cero')
      return
    }
    updateMaintenancePreferences({
      thresholdDays: Number(days),
      thresholdKm: Number(kilometers),
    })
    onClose()
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Anticipación de avisos"
      description="Un mantenimiento aparecerá cuando alcance cualquiera de los dos umbrales"
      footer={
        <PillButton onClick={submit} className="w-full">
          Guardar anticipación
        </PillButton>
      }
    >
      <div className="space-y-4">
        <Field label="Avisar con anticipación de">
          <div className="relative">
            <TextInput
              value={days}
              onChange={(event) => {
                setDays(event.target.value)
                setError('')
              }}
              inputMode="numeric"
              className="pr-14 font-mono tabular-nums"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400">
              días
            </span>
          </div>
        </Field>
        <Field label="O cuando falten">
          <div className="relative">
            <TextInput
              value={kilometers}
              onChange={(event) => {
                setKilometers(event.target.value)
                setError('')
              }}
              inputMode="numeric"
              className="pr-12 font-mono tabular-nums"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400">
              km
            </span>
          </div>
        </Field>
        {error ? (
          <p className="rounded-[12px] bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
            {error}
          </p>
        ) : null}
      </div>
    </BottomSheet>
  )
}
