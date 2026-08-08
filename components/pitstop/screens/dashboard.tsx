'use client'

import { useMemo } from 'react'
import { useStore } from '../store'
import { EmptyState, PillButton, SectionHeader } from '../primitives'
import { MaintenanceItem, ScheduleItem } from '../cards'
import {
  maintenanceScheduleFor,
  scheduleMetrics,
} from '@/lib/pitstop/helpers'
import { PageHeading } from '../top-bar'
import { CalendarCheck2, CarFront, Plus } from 'lucide-react'

export function DashboardScreen() {
  const {
    activeVehicle,
    activeSchedules,
    maintenancePreferences,
    maintenances,
    openSheet,
    navigate,
  } = useStore()

  const upcoming = useMemo(() => {
    if (!activeVehicle) return []
    const order = { vencido: 0, proximo: 1, 'al-dia': 2 } as const
    return activeSchedules
      .map((schedule) => ({
        schedule,
        metrics: scheduleMetrics(
          schedule,
          activeVehicle.mileage,
          maintenancePreferences,
        ),
      }))
      .filter((item) => item.metrics.status !== 'al-dia')
      .sort((a, b) => {
        const urgency = order[a.metrics.status] - order[b.metrics.status]
        if (urgency !== 0) return urgency
        return (
          (a.metrics.remainingDays ?? Number.MAX_SAFE_INTEGER) -
          (b.metrics.remainingDays ?? Number.MAX_SAFE_INTEGER)
        )
      })
  }, [activeSchedules, activeVehicle, maintenancePreferences])

  const recent = useMemo(
    () =>
      maintenances
        .filter((maintenance) => maintenance.vehicleId === activeVehicle?.id)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [activeVehicle, maintenances],
  )

  if (!activeVehicle) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-5 lg:px-8 lg:pt-8">
        <EmptyState
          icon={CarFront}
          title="Todavía no tenés vehículos"
          subtitle="Agregá tu primer vehículo para empezar a organizar sus mantenimientos."
          action={
            <PillButton onClick={() => openSheet({ type: 'add-vehicle' })}>
              <Plus className="size-5" /> Agregar vehículo
            </PillButton>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 pt-5 lg:max-w-[1200px] lg:px-8 lg:pt-8">
      <PageHeading
        title="Inicio"
        subtitle={`${activeVehicle.brand} ${activeVehicle.model} · ${activeVehicle.plate}`}
        className="hidden lg:flex"
      />

      <div className="space-y-8 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0 xl:gap-8">
        <section className="space-y-3 lg:col-span-7">
          <SectionHeader title="Próximos mantenimientos" />
          {upcoming.length > 0 ? (
            <div className="space-y-2.5">
              {upcoming.map(({ schedule }) => (
                <ScheduleItem
                  key={schedule.id}
                  schedule={schedule}
                  currentMileage={activeVehicle.mileage}
                  preferences={maintenancePreferences}
                  onClick={() =>
                    openSheet({ type: 'schedule-detail', scheduleId: schedule.id })
                  }
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-3.5 rounded-[18px] border border-neutral-200 bg-card p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-[#eafaf0] text-[#15803d]">
                <CalendarCheck2 className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">Estás al día</p>
                <p className="mt-0.5 text-sm text-neutral-500">
                  No hay mantenimientos dentro de tus umbrales.
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="space-y-3 lg:col-span-5">
          <SectionHeader
            title="Historial de mantenimientos"
            action={
              <button
                type="button"
                onClick={() => navigate({ name: 'calendario' })}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Ver todos
              </button>
            }
          />
          {recent.length > 0 ? (
            <div className="space-y-2.5">
              {recent.map((maintenance) => (
                <MaintenanceItem
                  key={maintenance.id}
                  maintenance={maintenance}
                  schedule={maintenanceScheduleFor(
                    maintenance,
                    activeSchedules,
                  )}
                  currentMileage={activeVehicle.mileage}
                  preferences={maintenancePreferences}
                  onClick={() =>
                    openSheet({
                      type: 'maintenance-detail',
                      maintenanceId: maintenance.id,
                    })
                  }
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[18px] border border-dashed border-neutral-200 bg-card px-5 py-8 text-center">
              <p className="font-display text-base font-bold text-foreground">
                Todavía no hay historial
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                El primer service que registres aparecerá acá.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
