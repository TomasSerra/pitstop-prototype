'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput } from '../form'
import { PillButton } from '../primitives'
import { ServiceSelector } from '../service-selector'
import { cn } from '@/lib/utils'
import { formatDate, formatKm } from '@/lib/pitstop/helpers'
import {
  DEFAULT_SERVICE,
  isKnownService,
  SERVICE_OPTIONS,
} from '@/lib/pitstop/services'
import { CalendarRange, Gauge } from 'lucide-react'

export function ScheduleForm({
  scheduleId,
  onClose,
}: {
  scheduleId?: string
  onClose: () => void
}) {
  const {
    activeVehicle,
    schedules,
    addSchedule,
    updateSchedule,
  } = useStore()
  const editing = scheduleId
    ? schedules.find((schedule) => schedule.id === scheduleId)
    : undefined
  const disabledTypes = schedules
    .filter(
      (schedule) =>
        schedule.vehicleId === activeVehicle?.id &&
        schedule.id !== editing?.id,
    )
    .map((schedule) => schedule.type)
  const initialService =
    SERVICE_OPTIONS.find(
      (service) =>
        service.name === 'Otro' ||
        !disabledTypes.some(
          (type) =>
            type.toLocaleLowerCase('es-AR') ===
            service.name.toLocaleLowerCase('es-AR'),
        ),
    )?.name ?? DEFAULT_SERVICE

  const [type, setType] = useState(
    editing && !isKnownService(editing.type)
      ? 'Otro'
      : editing?.type ?? initialService,
  )
  const [customType, setCustomType] = useState(
    editing && !isKnownService(editing.type) ? editing.type : '',
  )
  const [byKm, setByKm] = useState(Boolean(editing ? editing.intervalKm : true))
  const [byTime, setByTime] = useState(
    Boolean(editing ? editing.intervalMonths : true),
  )
  const [intervalKm, setIntervalKm] = useState(
    editing?.intervalKm ? String(editing.intervalKm) : '10000',
  )
  const [intervalMonths, setIntervalMonths] = useState(
    editing?.intervalMonths ? String(editing.intervalMonths) : '6',
  )
  const [error, setError] = useState('')

  if (!activeVehicle) return null

  const submit = () => {
    const resolvedType = type === 'Otro' ? customType.trim() : type
    if (!resolvedType) {
      setError('Escribí el nombre del mantenimiento')
      return
    }
    if (!byKm && !byTime) {
      setError('Elegí una frecuencia por fecha, kilómetros o ambas')
      return
    }
    if (byKm && (!intervalKm.trim() || Number(intervalKm) <= 0)) {
      setError('Ingresá una frecuencia válida en kilómetros')
      return
    }
    if (byTime && (!intervalMonths.trim() || Number(intervalMonths) <= 0)) {
      setError('Ingresá una frecuencia válida en meses')
      return
    }
    const duplicate = schedules.find(
      (schedule) =>
        schedule.vehicleId === activeVehicle.id &&
        schedule.type.toLocaleLowerCase('es-AR') ===
          resolvedType.toLocaleLowerCase('es-AR') &&
        schedule.id !== editing?.id,
    )
    if (duplicate) {
      setError('Ese servicio ya tiene una frecuencia definida')
      return
    }

    const payload = {
      type: resolvedType,
      intervalKm: byKm ? Number(intervalKm) : undefined,
      intervalMonths: byTime ? Number(intervalMonths) : undefined,
    }
    if (editing) {
      updateSchedule(editing.id, payload)
    } else {
      addSchedule({ ...payload, vehicleId: activeVehicle.id })
    }
    onClose()
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={editing ? 'Editar frecuencia' : 'Nueva frecuencia'}
      description="Definí cada cuánto repetir este servicio"
      footer={
        <PillButton type="button" onClick={submit} className="w-full">
          {editing ? 'Guardar frecuencia' : 'Crear frecuencia'}
        </PillButton>
      }
    >
      <div className="space-y-4">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-neutral-700">
            Mantenimiento
          </span>
          <ServiceSelector
            value={type}
            disabledValues={disabledTypes}
            onChange={(value) => {
              setType(value)
              setError('')
            }}
          />
        </div>

        {type === 'Otro' ? (
          <Field label="Nombre del mantenimiento">
            <TextInput
              value={customType}
              onChange={(event) => {
                setCustomType(event.target.value)
                setError('')
              }}
              placeholder="Ej. Revisión de dirección"
              autoFocus
            />
          </Field>
        ) : null}

        <FrequencyCard
          icon={Gauge}
          title="Por kilometraje"
          description="Avisar cada cierta cantidad de kilómetros"
          active={byKm}
          onToggle={() => {
            setByKm((value) => !value)
            setError('')
          }}
        >
          <Field label="Cada">
            <div className="relative">
              <TextInput
                value={intervalKm}
                onChange={(event) => setIntervalKm(event.target.value)}
                inputMode="numeric"
                className="pr-12 font-mono tabular-nums"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400">
                km
              </span>
            </div>
          </Field>
        </FrequencyCard>

        <FrequencyCard
          icon={CalendarRange}
          title="Por tiempo"
          description="Avisar después de una cantidad de meses"
          active={byTime}
          onToggle={() => {
            setByTime((value) => !value)
            setError('')
          }}
        >
          <Field label="Cada">
            <div className="relative">
              <TextInput
                value={intervalMonths}
                onChange={(event) => setIntervalMonths(event.target.value)}
                inputMode="numeric"
                className="pr-16 font-mono tabular-nums"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400">
                meses
              </span>
            </div>
          </Field>
        </FrequencyCard>

        {editing ? (
          <div className="rounded-[14px] bg-neutral-100 p-3.5 text-sm text-neutral-600">
            La próxima referencia se calcula desde el{' '}
            <strong className="font-semibold text-foreground">
              {formatDate(editing.baseDate)}
            </strong>{' '}
            y los{' '}
            <strong className="font-semibold text-foreground">
              {formatKm(editing.baseMileage)} km
            </strong>
            .
          </div>
        ) : (
          <p className="text-sm text-neutral-500">
            La referencia inicial será el último registro de este tipo. Si todavía
            no existe, se usarán la fecha y el kilometraje actuales.
          </p>
        )}

        {error ? (
          <p className="rounded-[12px] bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
            {error}
          </p>
        ) : null}
      </div>
    </BottomSheet>
  )
}

function FrequencyCard({
  icon: Icon,
  title,
  description,
  active,
  onToggle,
  children,
}: {
  icon: typeof Gauge
  title: string
  description: string
  active: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        'rounded-[18px] border p-4 transition-colors',
        active
          ? 'border-neutral-300 bg-neutral-50'
          : 'border-neutral-200 bg-card',
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        className="flex w-full items-start gap-3 text-left"
      >
        <span
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-[12px]',
            active
              ? 'bg-foreground text-background'
              : 'bg-neutral-100 text-neutral-500',
          )}
        >
          <Icon className="size-5" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-foreground">{title}</span>
          <span className="mt-0.5 block text-sm text-neutral-500">
            {description}
          </span>
        </span>
        <span
          className={cn(
            'mt-1 grid size-5 place-items-center rounded-full border-2',
            active
              ? 'border-red-600 bg-red-600 text-white'
              : 'border-neutral-300',
          )}
        >
          {active ? (
            <span className="size-1.5 rounded-full bg-white" />
          ) : null}
        </span>
      </button>
      {active ? <div className="mt-4">{children}</div> : null}
    </section>
  )
}
