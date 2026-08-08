'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'
import {
  formatCurrency,
  formatDate,
  formatKm,
  scheduleMetrics,
} from '@/lib/pitstop/helpers'
import type {
  Maintenance,
  MaintenancePreferences,
  MaintenanceSchedule,
  Vehicle,
  WishlistItem,
} from '@/lib/pitstop/types'
import {
  CalendarCheck2,
  CalendarClock,
  CalendarRange,
  ChevronRight,
  Clock3,
  Gauge,
  type LucideIcon,
} from 'lucide-react'
import { ServiceIcon } from './service-icon'

export function VehicleCard({
  vehicle,
  status,
  onClick,
  featured,
}: {
  vehicle: Vehicle
  status?: React.ReactNode
  onClick?: () => void
  featured?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-4 rounded-[20px] border border-neutral-200 bg-card p-3 text-left shadow-sm transition-all hover:shadow-md active:scale-[0.99]',
        featured && 'p-4',
      )}
    >
      <div
        className={cn(
          'relative shrink-0 overflow-hidden rounded-[14px] bg-neutral-100',
          featured ? 'size-24' : 'size-20',
        )}
      >
        <Image
          src={vehicle.photo || '/placeholder.svg'}
          alt={`${vehicle.brand} ${vehicle.model}`}
          fill
          sizes="96px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-display text-lg font-bold text-foreground">
            {vehicle.brand} {vehicle.model}
          </h3>
        </div>
        <p className="mt-0.5 truncate text-sm text-neutral-500">
          {vehicle.year} · {vehicle.plate}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="font-mono text-sm font-semibold tabular-nums text-neutral-700">
            {formatKm(vehicle.mileage)} km
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2 self-stretch">
        {status}
        <ChevronRight className="mt-auto size-5 text-neutral-400 transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  )
}

export function MaintenanceItem({
  maintenance,
  schedule,
  currentMileage,
  preferences,
  onClick,
}: {
  maintenance: Maintenance
  schedule?: MaintenanceSchedule
  currentMileage?: number
  preferences?: MaintenancePreferences
  onClick?: () => void
}) {
  const isRepair = maintenance.category === 'arreglo'
  const metrics =
    schedule && currentMileage !== undefined && preferences
      ? scheduleMetrics(schedule, currentMileage, preferences)
      : undefined
  const nextReference = [
    metrics?.dueDate ? formatDate(metrics.dueDate) : null,
    metrics?.dueMileage !== undefined
      ? `${formatKm(metrics.dueMileage)} km`
      : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <button
      onClick={onClick}
      className="group flex w-full items-start gap-3.5 rounded-[16px] border border-neutral-200 bg-card p-3.5 text-left transition-all hover:shadow-sm active:scale-[0.99]"
    >
      <ServiceIcon type={maintenance.type} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold text-foreground">{maintenance.type}</p>
          <span
            className={cn(
              'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
              isRepair
                ? 'bg-red-50 text-red-600'
                : 'bg-neutral-100 text-neutral-500',
            )}
          >
            {isRepair ? 'Arreglo' : 'Mantenimiento'}
          </span>
        </div>
        <div className="mt-2 space-y-1.5">
          <ReferenceLine
            icon={CalendarCheck2}
            label="Último"
            value={`${formatDate(maintenance.date)} · ${formatKm(maintenance.mileage)} km`}
          />
          <ReferenceLine
            icon={CalendarClock}
            label="Próximo"
            value={nextReference || 'Sin frecuencia definida'}
            muted={!nextReference}
          />
        </div>
      </div>
      <ChevronRight className="mt-1 size-4 shrink-0 text-neutral-300 transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

export function ScheduleItem({
  schedule,
  currentMileage,
  preferences,
  onClick,
}: {
  schedule: MaintenanceSchedule
  currentMileage: number
  preferences: MaintenancePreferences
  onClick?: () => void
}) {
  const metrics = scheduleMetrics(schedule, currentMileage, preferences)
  const showDays =
    metrics.remainingDays !== undefined &&
    (metrics.status === 'al-dia' ||
      metrics.remainingDays <= preferences.thresholdDays)
  const showKm =
    metrics.remainingKm !== undefined &&
    (metrics.status === 'al-dia' ||
      metrics.remainingKm <= preferences.thresholdKm)
  const criteriaCount = Number(showDays) + Number(showKm)

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group w-full rounded-[18px] border p-4 text-left transition-all hover:shadow-sm active:scale-[0.99]',
        metrics.status === 'vencido'
          ? 'border-red-600/20 bg-red-50'
          : metrics.status === 'proximo'
            ? 'border-[#f2d6a7] bg-[#fffaf0]'
            : 'border-neutral-200 bg-card',
      )}
    >
      <div className="flex items-center gap-3">
        <ServiceIcon type={schedule.type} className="bg-white shadow-sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold text-foreground">
            {schedule.type}
          </p>
          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-neutral-500">
            <CalendarCheck2 className="size-3.5 shrink-0" />
            <span>
              Último: {formatDate(schedule.baseDate)} a{' '}
              {formatKm(schedule.baseMileage)} km
            </span>
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-neutral-300 transition-transform group-hover:translate-x-0.5" />
      </div>

      <div
        className={cn(
          'mt-3 grid gap-3 border-t border-black/8 pt-3',
          criteriaCount === 2 && 'grid-cols-2',
        )}
      >
        {showDays &&
        metrics.remainingDays !== undefined &&
        metrics.dueDate ? (
          <RemainingMetric
            icon={Clock3}
            label="Tiempo restante"
            value={
              metrics.remainingDays === 0
                ? 'Hoy'
                : `${formatKm(Math.abs(metrics.remainingDays))} ${
                    Math.abs(metrics.remainingDays) === 1 ? 'día' : 'días'
                  }`
            }
            detail={
              metrics.remainingDays < 0
                ? `Venció el ${formatDate(metrics.dueDate)}`
                : formatDate(metrics.dueDate)
            }
            tone={
              metrics.remainingDays < 0
                ? 'danger'
                : metrics.remainingDays <= preferences.thresholdDays
                  ? 'warning'
                  : 'neutral'
            }
          />
        ) : null}
        {showKm &&
        metrics.remainingKm !== undefined &&
        metrics.dueMileage !== undefined ? (
          <RemainingMetric
            icon={Gauge}
            label="Kms restantes"
            value={`${formatKm(Math.abs(metrics.remainingKm))} km`}
            detail={
              metrics.remainingKm < 0
                ? `Excedido · límite ${formatKm(metrics.dueMileage)} km`
                : `Hasta ${formatKm(metrics.dueMileage)} km`
            }
            tone={
              metrics.remainingKm < 0
                ? 'danger'
                : metrics.remainingKm <= preferences.thresholdKm
                  ? 'warning'
                  : 'neutral'
            }
            divided={criteriaCount === 2}
          />
        ) : null}
      </div>
    </button>
  )
}

export function FrequencyItem({
  schedule,
  onClick,
}: {
  schedule: MaintenanceSchedule
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3.5 rounded-[16px] border border-neutral-200 bg-card p-3.5 text-left transition-all hover:shadow-sm active:scale-[0.99]"
    >
      <ServiceIcon type={schedule.type} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-foreground">{schedule.type}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
          {schedule.intervalKm ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600">
              <Gauge className="size-3.5 text-neutral-400" />
              Cada {formatKm(schedule.intervalKm)} km
            </span>
          ) : null}
          {schedule.intervalMonths ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600">
              <CalendarRange className="size-3.5 text-neutral-400" />
              Cada {schedule.intervalMonths}{' '}
              {schedule.intervalMonths === 1 ? 'mes' : 'meses'}
            </span>
          ) : null}
        </div>
      </div>
      <ChevronRight className="size-4 shrink-0 text-neutral-300 transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

function ReferenceLine({
  icon: Icon,
  label,
  value,
  muted,
}: {
  icon: LucideIcon
  label: string
  value: string
  muted?: boolean
}) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500">
      <Icon className="size-3.5 shrink-0 text-neutral-400" />
      <span className="shrink-0 font-medium">{label}:</span>
      <span className={cn('truncate', muted && 'text-neutral-400')}>
        {value}
      </span>
    </span>
  )
}

function RemainingMetric({
  icon: Icon,
  label,
  value,
  detail,
  tone,
  divided,
}: {
  icon: LucideIcon
  label: string
  value: string
  detail: string
  tone: 'danger' | 'warning' | 'neutral'
  divided?: boolean
}) {
  return (
    <span className={cn('min-w-0', divided && 'border-l border-black/8 pl-3')}>
      <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
        <Icon className="size-4 shrink-0" />
        {label}
      </span>
      <span
        className={cn(
          'mt-1 block font-display text-xl font-bold leading-none',
          tone === 'danger' && 'text-red-600',
          tone === 'warning' && 'text-[#b45309]',
          tone === 'neutral' && 'text-foreground',
        )}
      >
        {value}
      </span>
      <span className="mt-1 block truncate text-xs text-neutral-500">
        {detail}
      </span>
    </span>
  )
}

export function WishlistRow({
  item,
  onToggle,
  onRemove,
}: {
  item: WishlistItem
  onToggle?: () => void
  onRemove?: () => void
}) {
  const priorityColor = {
    alta: 'bg-red-50 text-red-600',
    media: 'bg-[#fef3e2] text-[#b45309]',
    baja: 'bg-neutral-100 text-neutral-500',
  }[item.priority]
  return (
    <div className="flex items-center gap-3 rounded-[16px] border border-neutral-200 bg-card p-3.5">
      <button
        onClick={onToggle}
        aria-label={item.bought ? 'Marcar como pendiente' : 'Marcar como comprado'}
        className={cn(
          'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors',
          item.bought
            ? 'border-success bg-success text-white'
            : 'border-neutral-300 bg-card',
        )}
      >
        {item.bought ? (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'truncate font-medium text-foreground',
            item.bought && 'text-neutral-400 line-through',
          )}
        >
          {item.name}
        </p>
        {item.note ? (
          <p className="truncate text-xs text-neutral-500">{item.note}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {typeof item.price === 'number' ? (
          <span className="font-mono text-sm font-semibold tabular-nums text-neutral-700">
            {formatCurrency(item.price)}
          </span>
        ) : null}
        <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase', priorityColor)}>
          {item.priority}
        </span>
      </div>
    </div>
  )
}
