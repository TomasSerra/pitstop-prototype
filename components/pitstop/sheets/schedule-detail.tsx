'use client'

import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { PillButton, StatusChip } from '../primitives'
import { ServiceIcon } from '../service-icon'
import {
  formatDate,
  formatKm,
  scheduleMetrics,
} from '@/lib/pitstop/helpers'
import { MoreVertical, Pencil } from 'lucide-react'

export function ScheduleDetail({
  scheduleId,
  onClose,
}: {
  scheduleId: string
  onClose: () => void
}) {
  const {
    schedules,
    activeVehicle,
    maintenancePreferences,
    openSheet,
  } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const schedule = schedules.find((item) => item.id === scheduleId)

  useEffect(() => {
    if (!menuOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('pointerdown', closeOutside)
    return () => window.removeEventListener('pointerdown', closeOutside)
  }, [menuOpen])

  if (!schedule || !activeVehicle) return null
  const metrics = scheduleMetrics(
    schedule,
    activeVehicle.mileage,
    maintenancePreferences,
  )
  const frequency = [
    schedule.intervalKm
      ? `cada ${formatKm(schedule.intervalKm)} km`
      : null,
    schedule.intervalMonths
      ? `cada ${schedule.intervalMonths} ${schedule.intervalMonths === 1 ? 'mes' : 'meses'}`
      : null,
  ]
    .filter(Boolean)
    .join(' o ')

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={schedule.type}
      description="Frecuencia definida"
      action={
        <div ref={menuRef} className="relative z-30">
          <button
            type="button"
            aria-label="Opciones de la frecuencia"
            onClick={(event) => {
              event.stopPropagation()
              setMenuOpen((open) => !open)
            }}
            className="grid size-9 place-items-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
          >
            <MoreVertical className="size-5" />
          </button>
          {menuOpen ? (
            <div
              className="animate-fade-in absolute right-0 top-11 z-30 w-40 overflow-hidden rounded-[14px] border border-neutral-200 bg-card py-1.5 shadow-lg"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  openSheet({ type: 'edit-schedule', scheduleId: schedule.id })
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-neutral-100"
              >
                <Pencil className="size-4" /> Editar
              </button>
            </div>
          ) : null}
        </div>
      }
      footer={
        <PillButton
          onClick={() =>
            openSheet({ type: 'register-maintenance', scheduleId: schedule.id })
          }
          className="w-full"
        >
          Registrar completado
        </PillButton>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3.5 rounded-[18px] bg-neutral-100 p-4">
          <ServiceIcon type={schedule.type} className="size-12 bg-card shadow-sm" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">{schedule.type}</p>
            <p className="mt-0.5 text-sm text-neutral-500">{frequency}</p>
          </div>
          <StatusChip status={metrics.status} />
        </div>

        <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
          {metrics.dueDate ? (
            <DetailRow label="Próxima fecha" value={formatDate(metrics.dueDate)} />
          ) : null}
          {metrics.dueMileage ? (
            <DetailRow
              label="Próximo kilometraje"
              value={`${formatKm(metrics.dueMileage)} km`}
            />
          ) : null}
          <DetailRow label="Último mantenimiento" value={formatDate(schedule.baseDate)} />
          <DetailRow
            label="Km del último mantenimiento"
            value={`${formatKm(schedule.baseMileage)} km`}
            last
          />
        </div>

        <div className="rounded-[16px] bg-neutral-100 p-4 text-sm leading-relaxed text-neutral-600">
          {metrics.status === 'vencido'
            ? `Está vencido por ${metrics.trigger === 'kilometraje' ? 'kilometraje' : metrics.trigger === 'fecha' ? 'fecha' : 'fecha y kilometraje'}.`
            : metrics.status === 'proximo'
              ? `Entró en tu umbral de anticipación por ${metrics.trigger === 'kilometraje' ? 'kilometraje' : metrics.trigger === 'fecha' ? 'fecha' : 'ambos criterios'}.`
              : 'Todavía se encuentra fuera de tus umbrales de anticipación.'}
        </div>
      </div>
    </BottomSheet>
  )
}

function DetailRow({
  label,
  value,
  last,
}: {
  label: string
  value: string
  last?: boolean
}) {
  return (
    <div
      className={`flex items-start justify-between gap-4 px-4 py-3.5 ${
        last ? '' : 'border-b border-neutral-200'
      }`}
    >
      <span className="text-sm text-neutral-500">{label}</span>
      <span className="max-w-[62%] text-right text-sm font-semibold text-foreground">
        {value}
      </span>
    </div>
  )
}
