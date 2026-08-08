import type {
  Maintenance,
  MaintenancePreferences,
  MaintenanceSchedule,
  UrgencyStatus,
} from './types'

export function formatKm(km: number): string {
  return new Intl.NumberFormat('es-AR').format(km)
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
  }).format(d)
}

function parseISO(iso: string): Date {
  return new Date(`${iso}T00:00:00`)
}

export function addMonthsISO(iso: string, months: number): string {
  const source = parseISO(iso)
  const day = source.getDate()
  const result = new Date(source.getFullYear(), source.getMonth() + months, 1)
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate()
  result.setDate(Math.min(day, lastDay))
  return [
    result.getFullYear(),
    String(result.getMonth() + 1).padStart(2, '0'),
    String(result.getDate()).padStart(2, '0'),
  ].join('-')
}

export function daysUntil(targetISO: string, fromISO = todayISO()): number {
  return Math.round(
    (parseISO(targetISO).getTime() - parseISO(fromISO).getTime()) / 86_400_000,
  )
}

export type ScheduleMetrics = {
  dueDate?: string
  dueMileage?: number
  remainingDays?: number
  remainingKm?: number
  status: UrgencyStatus
  trigger: 'fecha' | 'kilometraje' | 'ambos'
}

export function scheduleMetrics(
  schedule: MaintenanceSchedule,
  currentMileage: number,
  preferences: MaintenancePreferences,
  currentDate = todayISO(),
): ScheduleMetrics {
  const dueDate = schedule.intervalMonths
    ? addMonthsISO(schedule.baseDate, schedule.intervalMonths)
    : undefined
  const dueMileage = schedule.intervalKm
    ? schedule.baseMileage + schedule.intervalKm
    : undefined
  const remainingDays = dueDate ? daysUntil(dueDate, currentDate) : undefined
  const remainingKm =
    dueMileage === undefined ? undefined : dueMileage - currentMileage

  const dateOverdue = remainingDays !== undefined && remainingDays < 0
  const kmOverdue = remainingKm !== undefined && remainingKm < 0
  const dateSoon =
    remainingDays !== undefined && remainingDays <= preferences.thresholdDays
  const kmSoon =
    remainingKm !== undefined && remainingKm <= preferences.thresholdKm

  return {
    dueDate,
    dueMileage,
    remainingDays,
    remainingKm,
    status: dateOverdue || kmOverdue
      ? 'vencido'
      : dateSoon || kmSoon
        ? 'proximo'
        : 'al-dia',
    trigger:
      dateOverdue && kmOverdue
        ? 'ambos'
        : dateOverdue
          ? 'fecha'
          : kmOverdue
            ? 'kilometraje'
            : dateSoon && kmSoon
              ? 'ambos'
              : dateSoon
                ? 'fecha'
                : 'kilometraje',
  }
}

export const STATUS_LABEL: Record<UrgencyStatus, string> = {
  'al-dia': 'Al día',
  proximo: 'Próximo',
  vencido: 'Vencido',
}

export function maintenanceScheduleFor(
  maintenance: Maintenance,
  schedules: MaintenanceSchedule[],
): MaintenanceSchedule | undefined {
  return (
    schedules.find((schedule) => schedule.id === maintenance.scheduleId) ??
    schedules.find(
      (schedule) =>
        schedule.vehicleId === maintenance.vehicleId &&
        schedule.type.toLocaleLowerCase('es-AR') ===
          maintenance.type.toLocaleLowerCase('es-AR'),
    )
  )
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}
