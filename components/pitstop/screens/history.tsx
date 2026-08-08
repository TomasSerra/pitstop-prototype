'use client'

import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Chip, EmptyState, PillButton } from '../primitives'
import { MaintenanceItem } from '../cards'
import { maintenanceScheduleFor } from '@/lib/pitstop/helpers'
import type { Maintenance, MaintenanceCategory } from '@/lib/pitstop/types'
import { Search, List, GitCommitVertical, Plus, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

type SortKey = 'fecha' | 'km' | 'costo'
type FilterCat = 'todos' | MaintenanceCategory

export function MaintenanceHistory({ vehicleId }: { vehicleId: string }) {
  const {
    maintenances,
    schedules,
    activeVehicle,
    maintenancePreferences,
    openSheet,
  } = useStore()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<FilterCat>('todos')
  const [sort, setSort] = useState<SortKey>('fecha')
  const [viewMode, setViewMode] = useState<'lista' | 'timeline'>('lista')

  const items = useMemo(() => {
    let list = maintenances.filter((m) => m.vehicleId === vehicleId)
    if (cat !== 'todos') list = list.filter((m) => m.category === cat)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (m) =>
          m.type.toLowerCase().includes(q) ||
          m.workshop?.toLowerCase().includes(q) ||
          m.notes?.toLowerCase().includes(q),
      )
    }
    list = [...list].sort((a, b) => {
      if (sort === 'fecha') return b.date.localeCompare(a.date)
      if (sort === 'km') return b.mileage - a.mileage
      return (b.cost ?? 0) - (a.cost ?? 0)
    })
    return list
  }, [maintenances, vehicleId, cat, query, sort])

  const total = maintenances.filter((m) => m.vehicleId === vehicleId).length

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-neutral-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar en el historial"
          className="h-11 w-full rounded-full border border-neutral-200 bg-card pl-11 pr-4 text-[15px] outline-none transition-all placeholder:text-neutral-400 focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
        />
      </div>

      {/* Filters + view toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          <Chip active={cat === 'todos'} onClick={() => setCat('todos')}>Todos</Chip>
          <Chip active={cat === 'mantenimiento'} onClick={() => setCat('mantenimiento')}>Mantenimiento</Chip>
          <Chip active={cat === 'arreglo'} onClick={() => setCat('arreglo')}>Arreglo</Chip>
        </div>
        <div className="flex shrink-0 rounded-full border border-neutral-200 bg-card p-0.5">
          <ToggleBtn active={viewMode === 'lista'} onClick={() => setViewMode('lista')} label="Vista lista">
            <List className="size-4" />
          </ToggleBtn>
          <ToggleBtn active={viewMode === 'timeline'} onClick={() => setViewMode('timeline')} label="Vista línea de tiempo">
            <GitCommitVertical className="size-4" />
          </ToggleBtn>
        </div>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2 px-1">
        <span className="text-xs font-medium text-neutral-500">Ordenar por</span>
        {(['fecha', 'km', 'costo'] as SortKey[]).map((k) => (
          <button
            key={k}
            onClick={() => setSort(k)}
            className={cn(
              'text-xs font-semibold capitalize transition-colors',
              sort === k ? 'text-red-600' : 'text-neutral-400 hover:text-neutral-700',
            )}
          >
            {k}
          </button>
        ))}
      </div>

      {/* List */}
      {items.length === 0 ? (
        total === 0 ? (
          <EmptyState
            icon={Wrench}
            title="Sin mantenimientos"
            subtitle="Registrá el primer servicio de este vehículo para empezar su historial."
            action={
              <PillButton onClick={() => openSheet({ type: 'register-maintenance' })}>
                <Plus className="size-5" /> Registrar mantenimiento
              </PillButton>
            }
          />
        ) : (
          <p className="py-10 text-center text-sm text-neutral-500">
            No hay resultados para tu búsqueda.
          </p>
        )
      ) : viewMode === 'lista' ? (
        <div className="space-y-2.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-3 lg:space-y-0">
          {items.map((m) => (
            <MaintenanceItem
              key={m.id}
              maintenance={m}
              schedule={maintenanceScheduleFor(m, schedules)}
              currentMileage={activeVehicle?.mileage}
              preferences={maintenancePreferences}
              onClick={() =>
                openSheet({ type: 'maintenance-detail', maintenanceId: m.id })
              }
            />
          ))}
        </div>
      ) : (
        <Timeline
          items={items}
          schedules={schedules}
          currentMileage={activeVehicle?.mileage}
          preferences={maintenancePreferences}
        />
      )}
    </div>
  )
}

function ToggleBtn({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean
  onClick: () => void
  label: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'grid size-8 place-items-center rounded-full transition-colors',
        active ? 'bg-foreground text-background' : 'text-neutral-400',
      )}
    >
      {children}
    </button>
  )
}

function Timeline({
  items,
  schedules,
  currentMileage,
  preferences,
}: {
  items: Maintenance[]
  schedules: ReturnType<typeof useStore>['schedules']
  currentMileage?: number
  preferences: ReturnType<typeof useStore>['maintenancePreferences']
}) {
  const { openSheet } = useStore()
  return (
    <ol className="relative ml-2 space-y-4 border-l-2 border-neutral-200 pl-6">
      {items.map((maintenance) => (
        <li key={maintenance.id} className="relative">
          <span className="absolute -left-[1.9rem] top-5 size-2 rounded-full bg-neutral-300 ring-4 ring-neutral-50" />
          <MaintenanceItem
            maintenance={maintenance}
            schedule={maintenanceScheduleFor(maintenance, schedules)}
            currentMileage={currentMileage}
            preferences={preferences}
            onClick={() =>
              openSheet({
                type: 'maintenance-detail',
                maintenanceId: maintenance.id,
              })
            }
          />
        </li>
      ))}
    </ol>
  )
}
