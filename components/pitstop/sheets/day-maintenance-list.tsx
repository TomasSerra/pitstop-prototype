'use client'

import { BottomSheet } from '../bottom-sheet'
import { ServiceIcon } from '../service-icon'
import { useStore } from '../store'
import { formatDate, formatKm, scheduleMetrics } from '@/lib/pitstop/helpers'
import { cn } from '@/lib/utils'
import { ChevronRight } from 'lucide-react'

type DayItem = {
  id: string
  type: string
  detail: string
  status: 'completado' | 'vencido' | 'a-realizar'
  target: 'maintenance-detail' | 'schedule-detail'
}

export function DayMaintenanceList({
  date,
  onClose,
}: {
  date: string
  onClose: () => void
}) {
  const {
    activeVehicle,
    activeSchedules,
    maintenances,
    maintenancePreferences,
    openSheet,
  } = useStore()

  if (!activeVehicle) return null

  const completed: DayItem[] = maintenances
    .filter(
      (maintenance) =>
        maintenance.vehicleId === activeVehicle.id && maintenance.date === date,
    )
    .map((maintenance) => ({
      id: maintenance.id,
      type: maintenance.type,
      detail: `${formatKm(maintenance.mileage)} km · ${
        maintenance.category === 'arreglo' ? 'Arreglo' : 'Mantenimiento'
      }`,
      status: 'completado',
      target: 'maintenance-detail',
    }))

  const scheduled: DayItem[] = activeSchedules.flatMap((schedule) => {
    const metrics = scheduleMetrics(
      schedule,
      activeVehicle.mileage,
      maintenancePreferences,
    )
    if (metrics.dueDate !== date) return []
    return [
      {
        id: schedule.id,
        type: schedule.type,
        detail:
          metrics.dueMileage !== undefined
            ? `Próximo a los ${formatKm(metrics.dueMileage)} km`
            : 'Programado por fecha',
        status: metrics.status === 'vencido' ? 'vencido' : 'a-realizar',
        target: 'schedule-detail',
      },
    ]
  })

  const order = { vencido: 0, 'a-realizar': 1, completado: 2 }
  const items = [...completed, ...scheduled].sort(
    (a, b) => order[a.status] - order[b.status],
  )

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Mantenimientos del día"
      description={formatDate(date)}
    >
      <div className="space-y-2.5">
        {items.map((item) => (
          <button
            key={`${item.target}-${item.id}`}
            type="button"
            onClick={() =>
              item.target === 'maintenance-detail'
                ? openSheet({
                    type: 'maintenance-detail',
                    maintenanceId: item.id,
                  })
                : openSheet({ type: 'schedule-detail', scheduleId: item.id })
            }
            className="flex w-full items-center gap-3 rounded-[16px] border border-neutral-200 bg-card p-3 text-left transition-all hover:shadow-sm active:scale-[0.99]"
          >
            <ServiceIcon type={item.type} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-foreground">
                {item.type}
              </span>
              <span className="mt-0.5 block truncate text-sm text-neutral-500">
                {item.detail}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-2">
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold',
                  item.status === 'completado' &&
                    'bg-[#eafaf0] text-[#15803d]',
                  item.status === 'vencido' && 'bg-red-50 text-red-600',
                  item.status === 'a-realizar' &&
                    'bg-[#fef3e2] text-[#b45309]',
                )}
              >
                {item.status === 'completado'
                  ? 'Completado'
                  : item.status === 'vencido'
                    ? 'Vencido'
                    : 'A realizar'}
              </span>
              <ChevronRight className="size-4 text-neutral-400" />
            </span>
          </button>
        ))}
      </div>
    </BottomSheet>
  )
}
