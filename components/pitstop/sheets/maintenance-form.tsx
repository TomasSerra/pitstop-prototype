'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextArea, TextInput } from '../form'
import { PillButton } from '../primitives'
import { ServiceSelector } from '../service-selector'
import { cn } from '@/lib/utils'
import { todayISO } from '@/lib/pitstop/helpers'
import { type MaintenanceCategory } from '@/lib/pitstop/types'
import {
  DEFAULT_SERVICE,
  isKnownService,
} from '@/lib/pitstop/services'
import { CarFront, ImagePlus } from 'lucide-react'

export function MaintenanceForm({
  maintenanceId,
  scheduleId,
  onClose,
}: {
  maintenanceId?: string
  scheduleId?: string
  onClose: () => void
}) {
  const {
    activeVehicle,
    maintenances,
    schedules,
    addMaintenance,
    updateMaintenance,
  } = useStore()

  const editing = maintenanceId
    ? maintenances.find((maintenance) => maintenance.id === maintenanceId)
    : undefined
  const linkedSchedule = scheduleId
    ? schedules.find((schedule) => schedule.id === scheduleId)
    : undefined

  const initialType = editing?.type ?? linkedSchedule?.type ?? DEFAULT_SERVICE
  const [form, setForm] = useState({
    type: isKnownService(initialType) ? initialType : 'Otro',
    customType: isKnownService(initialType) ? '' : initialType,
    category: (editing?.category ?? 'mantenimiento') as MaintenanceCategory,
    date: editing?.date ?? todayISO(),
    mileage: editing?.mileage
      ? String(editing.mileage)
      : activeVehicle
        ? String(activeVehicle.mileage)
        : '',
    workshop: editing?.workshop ?? '',
    cost: editing?.cost ? String(editing.cost) : '',
    notes: editing?.notes ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!activeVehicle) return null

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const submit = () => {
    const nextErrors: Record<string, string> = {}
    const resolvedType =
      form.type === 'Otro' ? form.customType.trim() : form.type
    if (!resolvedType) {
      nextErrors.type = 'Escribí el nombre del servicio'
    }
    if (!form.mileage.trim() || Number.isNaN(Number(form.mileage))) {
      nextErrors.mileage = 'Ingresá el kilometraje'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      vehicleId: activeVehicle.id,
      scheduleId: editing?.scheduleId ?? linkedSchedule?.id,
      type: resolvedType,
      category: form.category,
      date: form.date,
      mileage: Number(form.mileage),
      workshop: form.workshop.trim() || undefined,
      cost: form.cost.trim() ? Number(form.cost) : undefined,
      notes: form.notes.trim() || undefined,
    }

    if (editing) {
      updateMaintenance(editing.id, payload)
    } else {
      addMaintenance(payload)
    }
    onClose()
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={editing ? 'Editar servicio' : 'Registrar servicio'}
      description={editing ? undefined : 'Anotá el trabajo realizado'}
      footer={
        <PillButton type="button" onClick={submit} className="w-full">
          {editing ? 'Guardar cambios' : 'Guardar servicio'}
        </PillButton>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[14px] bg-neutral-100 p-3">
          <span className="grid size-9 place-items-center rounded-[11px] bg-card text-neutral-700 shadow-sm">
            <CarFront className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {activeVehicle.brand} {activeVehicle.model}
            </p>
            <p className="text-xs text-neutral-500">{activeVehicle.plate}</p>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-neutral-700">
            Servicio
          </span>
          <ServiceSelector
            value={form.type}
            onChange={(value) => {
              set('type', value)
              setErrors((current) => ({ ...current, type: '' }))
            }}
          />
        </div>

        {form.type === 'Otro' ? (
          <Field label="Nombre del mantenimiento" error={errors.type}>
            <TextInput
              value={form.customType}
              onChange={(event) => {
                set('customType', event.target.value)
                setErrors((current) => ({ ...current, type: '' }))
              }}
              placeholder="Ej. Revisión de dirección"
              autoFocus
            />
          </Field>
        ) : null}

        <div>
          <span className="mb-1.5 block text-sm font-medium text-neutral-700">
            Tipo de servicio
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {(['mantenimiento', 'arreglo'] as MaintenanceCategory[]).map(
              (category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => set('category', category)}
                  className={cn(
                    'h-12 rounded-[14px] border text-sm font-semibold capitalize transition-all active:scale-[0.98]',
                    form.category === category
                      ? category === 'arreglo'
                        ? 'border-red-600 bg-red-50 text-red-600'
                        : 'border-foreground bg-foreground text-background'
                      : 'border-neutral-200 bg-card text-neutral-700',
                  )}
                >
                  {category}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha">
            <TextInput
              type="date"
              value={form.date}
              onChange={(event) => set('date', event.target.value)}
            />
          </Field>
          <Field label="Kilometraje" error={errors.mileage}>
            <TextInput
              value={form.mileage}
              onChange={(event) => set('mileage', event.target.value)}
              placeholder="48000"
              inputMode="numeric"
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Taller / lugar">
            <TextInput
              value={form.workshop}
              onChange={(event) => set('workshop', event.target.value)}
              placeholder="Lubricentro"
            />
          </Field>
          <Field label="Costo">
            <TextInput
              value={form.cost}
              onChange={(event) => set('cost', event.target.value)}
              placeholder="42000"
              inputMode="numeric"
            />
          </Field>
        </div>

        <Field label="Notas (opcional)">
          <TextArea
            value={form.notes}
            onChange={(event) => set('notes', event.target.value)}
            placeholder="Detalles del servicio..."
          />
        </Field>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-neutral-300 bg-neutral-50 py-3.5 text-sm font-medium text-neutral-500 transition-colors hover:border-neutral-400"
        >
          <ImagePlus className="size-5" /> Adjuntar comprobante
        </button>
      </div>
    </BottomSheet>
  )
}
