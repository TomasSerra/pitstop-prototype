'use client'

import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { PageHeading } from '../top-bar'
import { EmptyState, SectionHeader } from '../primitives'
import { ScheduleItem } from '../cards'
import { MaintenanceHistory } from './history'
import { scheduleMetrics, todayISO } from '@/lib/pitstop/helpers'
import { cn } from '@/lib/utils'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = [
  { short: 'L', long: 'Lunes' },
  { short: 'M', long: 'Martes' },
  { short: 'M', long: 'Miércoles' },
  { short: 'J', long: 'Jueves' },
  { short: 'V', long: 'Viernes' },
  { short: 'S', long: 'Sábado' },
  { short: 'D', long: 'Domingo' },
]

function toISO(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function CalendarScreen() {
  const {
    activeVehicle,
    activeSchedules,
    maintenancePreferences,
    maintenances,
    openSheet,
  } = useStore()
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )

  const eventsByDate = useMemo(() => {
    const events = new Map<
      string,
      { id: string; label: string; status: 'completado' | 'vencido' | 'a-realizar' }[]
    >()
    if (!activeVehicle) return events

    for (const maintenance of maintenances) {
      if (maintenance.vehicleId !== activeVehicle.id) continue
      const current = events.get(maintenance.date) ?? []
      current.push({
        id: maintenance.id,
        label: maintenance.type,
        status: 'completado',
      })
      events.set(maintenance.date, current)
    }

    for (const schedule of activeSchedules) {
      const metrics = scheduleMetrics(
        schedule,
        activeVehicle.mileage,
        maintenancePreferences,
      )
      if (!metrics.dueDate) continue
      const current = events.get(metrics.dueDate) ?? []
      current.push({
        id: schedule.id,
        label: schedule.type,
        status: metrics.status === 'vencido' ? 'vencido' : 'a-realizar',
      })
      events.set(metrics.dueDate, current)
    }
    return events
  }, [
    activeSchedules,
    activeVehicle,
    maintenancePreferences,
    maintenances,
  ])

  const calendarDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const mondayOffset = (first.getDay() + 6) % 7
    const start = new Date(first)
    start.setDate(first.getDate() - mondayOffset)
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      return date
    })
  }, [month])

  const kmOnlySchedules = activeSchedules.filter(
    (schedule) => schedule.intervalKm && !schedule.intervalMonths,
  )

  if (!activeVehicle) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-5 lg:px-8 lg:pt-8">
        <EmptyState
          icon={CalendarDays}
          title="Elegí un vehículo"
          subtitle="El calendario se arma con los mantenimientos del vehículo seleccionado."
        />
      </div>
    )
  }

  const monthLabel = new Intl.DateTimeFormat('es-AR', {
    month: 'long',
    year: 'numeric',
  }).format(month)

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 pt-5 lg:max-w-[1200px] lg:px-8 lg:pt-8">
      <div>
        <PageHeading
          title="Calendario"
          subtitle={`Mantenimientos de ${activeVehicle.brand} ${activeVehicle.model}`}
        />

        <div className="mt-4 space-y-8 xl:grid xl:grid-cols-12 xl:items-start xl:gap-8 xl:space-y-0">
          <section
            className={cn(
              'overflow-hidden rounded-[22px] border border-neutral-200 bg-card shadow-sm',
              kmOnlySchedules.length > 0
                ? 'xl:col-span-8'
                : 'xl:col-span-12',
            )}
          >
            <div className="flex items-center justify-between px-4 py-4 lg:px-6 lg:py-5">
              <button
                type="button"
                aria-label="Mes anterior"
                onClick={() =>
                  setMonth(
                    (current) =>
                      new Date(current.getFullYear(), current.getMonth() - 1, 1),
                  )
                }
                className="grid size-9 place-items-center rounded-full text-neutral-700 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-95"
              >
                <ChevronLeft className="size-5" />
              </button>
              <h2 className="font-display text-base font-bold capitalize text-foreground lg:text-lg">
                {monthLabel}
              </h2>
              <button
                type="button"
                aria-label="Mes siguiente"
                onClick={() =>
                  setMonth(
                    (current) =>
                      new Date(current.getFullYear(), current.getMonth() + 1, 1),
                  )
                }
                className="grid size-9 place-items-center rounded-full text-neutral-700 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-95"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 border-y border-neutral-200 bg-neutral-50 px-2 py-2 lg:px-3 lg:py-2.5">
              {WEEKDAYS.map((day) => (
                <span
                  key={day.long}
                  className="text-center text-[11px] font-semibold text-neutral-500"
                >
                  <span className="lg:hidden">{day.short}</span>
                  <span className="hidden lg:inline">{day.long}</span>
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 p-2 lg:gap-1 lg:p-3">
              {calendarDays.map((date) => {
                const iso = toISO(date)
                const events = eventsByDate.get(iso) ?? []
                const inMonth = date.getMonth() === month.getMonth()
                const isToday = iso === todayISO()
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={events.length === 0}
                    onClick={() =>
                      events.length > 0
                        ? openSheet({ type: 'day-maintenance-list', date: iso })
                        : undefined
                    }
                    className={cn(
                      'flex min-h-12 flex-col items-center rounded-[11px] py-1.5 outline-none lg:min-h-24 lg:items-stretch lg:px-2 lg:py-2',
                      isToday && 'bg-neutral-900 text-white',
                      !inMonth && !isToday && 'text-neutral-300',
                      events.length > 0 &&
                        !isToday &&
                        'cursor-pointer hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-red-600',
                    )}
                    aria-label={
                      events.length > 0
                        ? `${date.getDate()}: ${events.map((event) => event.label).join(', ')}`
                        : undefined
                    }
                  >
                    <span
                      className={cn(
                        'text-xs font-semibold lg:text-left',
                        inMonth && !isToday && 'text-neutral-700',
                      )}
                    >
                      {date.getDate()}
                    </span>
                    <span
                      className="mt-1 flex max-w-full gap-0.5 lg:hidden"
                      aria-hidden
                    >
                      {events.slice(0, 3).map((event) => (
                        <EventDot
                          key={`${event.id}-${event.status}`}
                          status={event.status}
                          isToday={isToday}
                        />
                      ))}
                    </span>
                    {events.length > 0 ? (
                      <span className="mt-2 hidden min-w-0 space-y-1 lg:block">
                        {events.slice(0, 2).map((event) => (
                          <span
                            key={`${event.id}-${event.status}-label`}
                            className="flex min-w-0 items-center gap-1.5"
                          >
                            <EventDot
                              status={event.status}
                              isToday={isToday}
                            />
                            <span
                              className={cn(
                                'truncate text-[10px] font-medium',
                                isToday ? 'text-white/80' : 'text-neutral-500',
                              )}
                            >
                              {event.label}
                            </span>
                          </span>
                        ))}
                        {events.length > 2 ? (
                          <span
                            className={cn(
                              'block text-[10px] font-semibold',
                              isToday ? 'text-white/70' : 'text-neutral-400',
                            )}
                          >
                            +{events.length - 2} más
                          </span>
                        ) : null}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-neutral-200 px-4 py-3 lg:px-6">
              <Legend color="bg-success" label="Completado" />
              <Legend color="bg-red-600" label="Vencido" />
              <Legend color="bg-warning" label="A realizar" />
            </div>
          </section>

          {kmOnlySchedules.length > 0 ? (
            <section className="space-y-3 xl:col-span-4">
              <SectionHeader title="Por kilometraje" />
              <div className="space-y-2.5">
                {kmOnlySchedules.map((schedule) => (
                  <ScheduleItem
                    key={schedule.id}
                    schedule={schedule}
                    currentMileage={activeVehicle.mileage}
                    preferences={maintenancePreferences}
                    onClick={() =>
                      openSheet({
                        type: 'schedule-detail',
                        scheduleId: schedule.id,
                      })
                    }
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      <section className="space-y-3">
        <SectionHeader title="Historial completo" />
        <MaintenanceHistory vehicleId={activeVehicle.id} />
      </section>
    </div>
  )
}

function EventDot({
  status,
  isToday,
}: {
  status: 'completado' | 'vencido' | 'a-realizar'
  isToday: boolean
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'size-1.5 shrink-0 rounded-full',
        status === 'completado' && 'bg-success',
        status === 'vencido' && 'bg-red-600',
        status === 'a-realizar' && 'bg-warning',
        isToday && 'ring-1 ring-white',
      )}
    />
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-neutral-600">
      <span className={cn('size-2 rounded-full', color)} />
      {label}
    </span>
  )
}
