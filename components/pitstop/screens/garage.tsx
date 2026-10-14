'use client'

import Image from 'next/image'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useStore, type GarageTab } from '../store'
import { IconAction, PageHeading } from '../top-bar'
import { EmptyState, Odometer, PillButton, StatusChip } from '../primitives'
import { FrequencyItem } from '../cards'
import { WishlistPanel } from '../wishlist-panel'
import { ServiceIcon } from '../service-icon'
import { scheduleMetrics } from '@/lib/pitstop/helpers'
import { cn } from '@/lib/utils'
import type { Vehicle } from '@/lib/pitstop/types'
import {
  CarFront,
  Heart,
  Info,
  ThumbsUp,
  MoreVertical,
  Pencil,
  Plus,
  Share2,
  Trash2,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

const TABS: { key: GarageTab; label: string; icon: LucideIcon }[] = [
  { key: 'info', label: 'Información', icon: Info },
  { key: 'recomendados', label: 'Recomendados', icon: ThumbsUp },
  { key: 'deseos', label: 'Deseos', icon: Heart },
]

export function GarageScreen() {
  const {
    activeVehicle,
    activeSchedules,
    maintenancePreferences,
    garageTab,
    setGarageTab,
    openSheet,
  } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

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

  const overallStatus = useMemo(() => {
    if (!activeVehicle) return 'al-dia' as const
    const statuses = activeSchedules.map(
      (schedule) =>
        scheduleMetrics(
          schedule,
          activeVehicle.mileage,
          maintenancePreferences,
        ).status,
    )
    if (statuses.includes('vencido')) return 'vencido' as const
    if (statuses.includes('proximo')) return 'proximo' as const
    return 'al-dia' as const
  }, [activeSchedules, activeVehicle, maintenancePreferences])

  if (!activeVehicle) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-5 lg:px-8 lg:pt-8">
        <EmptyState
          icon={CarFront}
          title="Tu garage está vacío"
          subtitle="Agregá tu primer vehículo para consultar su ficha y programar mantenimientos."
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
    <div className="mx-auto max-w-2xl px-4 pt-5 lg:max-w-[1200px] lg:px-8 lg:pt-8">
      <PageHeading
        title="Garage"
        subtitle={`${activeVehicle.brand} ${activeVehicle.model} · ${activeVehicle.plate}`}
        action={
          <div ref={menuRef} className="relative z-50">
            <IconAction
              icon={MoreVertical}
              label="Opciones del vehículo"
              onClick={() => setMenuOpen((open) => !open)}
              className="border border-neutral-200 bg-card shadow-sm"
            />
            {menuOpen ? (
              <div
                className="animate-fade-in absolute right-0 top-11 z-50 w-48 overflow-hidden rounded-[16px] border border-neutral-200 bg-card py-1.5 shadow-lg"
              >
                <MenuItem
                  icon={Pencil}
                  label="Editar"
                  onClick={() => {
                    setMenuOpen(false)
                    openSheet({
                      type: 'edit-vehicle',
                      vehicleId: activeVehicle.id,
                    })
                  }}
                />
                <MenuItem
                  icon={Share2}
                  label="Compartir"
                  onClick={() => {
                    setMenuOpen(false)
                    openSheet({ type: 'share', vehicleId: activeVehicle.id })
                  }}
                />
                <MenuItem
                  icon={Trash2}
                  label="Eliminar"
                  destructive
                  onClick={() => {
                    setMenuOpen(false)
                    openSheet({
                      type: 'confirm-delete-vehicle',
                      vehicleId: activeVehicle.id,
                    })
                  }}
                />
              </div>
            ) : null}
          </div>
        }
      />

      <div className="lg:grid lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-6 xl:gap-8">
        <section className="mt-4 min-w-0 rounded-[24px] border border-neutral-200 bg-card p-4 sm:p-5 lg:sticky lg:top-8 lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-neutral-100">
            <Image
              src={activeVehicle.photo || '/placeholder.svg'}
              alt={`${activeVehicle.brand} ${activeVehicle.model}`}
              fill
              sizes="(max-width: 1023px) 400px, 440px"
              className="object-cover"
              priority
            />
          </div>
          <div className="space-y-5 pt-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 className="min-w-0 break-words font-display text-xl font-bold text-foreground sm:text-2xl">
                  {activeVehicle.brand} {activeVehicle.model}
                </h2>
                <StatusChip status={overallStatus} className="shrink-0" />
              </div>
              <p className="mt-2 break-words text-sm text-neutral-500">
                {activeVehicle.year} · {activeVehicle.fuel}
                {activeVehicle.nickname ? ` · “${activeVehicle.nickname}”` : ''}
              </p>
            </div>
            <div className="min-w-0 text-left">
              <Odometer value={activeVehicle.mileage} />
              <button
                type="button"
                onClick={() =>
                  openSheet({ type: 'update-km', vehicleId: activeVehicle.id })
                }
                className="mt-1 inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-red-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                Actualizar km
              </button>
            </div>
          </div>
        </section>

        <div className="min-w-0 lg:mt-4">
          <div className="no-scrollbar sticky top-16 z-20 -mx-4 mt-5 flex gap-0 overflow-x-auto border-b border-neutral-200 bg-neutral-50/92 px-4 backdrop-blur-xl lg:top-0 lg:mx-0 lg:mt-0 lg:px-0">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setGarageTab(tab.key)}
                className={cn(
                  'relative inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 px-2 py-3 text-xs font-semibold transition-colors min-[380px]:px-3 min-[380px]:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600',
                  garageTab === tab.key
                    ? 'text-foreground'
                    : 'text-neutral-400 hover:text-neutral-700',
                )}
              >
                <tab.icon className="size-4 shrink-0" aria-hidden="true" />
                {tab.label}
                {garageTab === tab.key ? (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-red-600" />
                ) : null}
              </button>
            ))}
          </div>

          <div className="py-5">
            {garageTab === 'info' ? <InfoTab vehicle={activeVehicle} /> : null}

            {garageTab === 'recomendados' ? (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <PillButton
                    variant="secondary"
                    className="h-10"
                    onClick={() => openSheet({ type: 'add-schedule' })}
                  >
                    <Plus className="size-4" /> Nueva frecuencia
                  </PillButton>
                </div>
                {activeSchedules.length === 0 ? (
                  <EmptyState
                    icon={Wrench}
                    title="Sin frecuencias definidas"
                    subtitle="Definí una frecuencia por tiempo, kilómetros o ambos criterios."
                    action={
                      <PillButton onClick={() => openSheet({ type: 'add-schedule' })}>
                        <Plus className="size-5" /> Nueva frecuencia
                      </PillButton>
                    }
                  />
                ) : (
                  <div className="space-y-2.5 min-[1360px]:grid min-[1360px]:grid-cols-2 min-[1360px]:gap-3 min-[1360px]:space-y-0">
                    {activeSchedules.map((schedule) => (
                      <FrequencyItem
                        key={schedule.id}
                        schedule={schedule}
                        onClick={() =>
                          openSheet({
                            type: 'schedule-detail',
                            scheduleId: schedule.id,
                          })
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {garageTab === 'deseos' ? <WishlistPanel key={activeVehicle.id} vehicleId={activeVehicle.id} /> : null}
          </div>
        </div>
      </div>
    </div>
  )
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  destructive,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-neutral-100',
        destructive ? 'text-red-600' : 'text-foreground',
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}

function InfoTab({ vehicle }: { vehicle: Vehicle }) {
  const oilValue = (type: string, quantity?: number) =>
    `${type || 'A definir'}${quantity ? ` · ${quantity} L` : ''}`
  const tireValue = (size: string, pressure?: number) =>
    `${size || 'A definir'}${pressure ? ` · ${pressure} PSI` : ''}`

  return (
    <div className="space-y-3 xl:grid xl:grid-cols-2 xl:items-stretch xl:gap-3 xl:space-y-0">
      <InfoSection
        serviceType="Identificación"
        title="Identificación"
        className="xl:col-span-2"
      >
        <InfoGrid
          items={[
            ['Marca', vehicle.brand],
            ['Modelo', vehicle.model],
            ['Año', String(vehicle.year)],
            ['Combustible', vehicle.fuel],
            ['Patente', vehicle.plate],
            ['Kilometraje', `${vehicle.mileage.toLocaleString('es-AR')} km`],
          ]}
        />
      </InfoSection>
      <InfoSection serviceType="Cambio de aceite" title="Lubricantes">
        <InfoRow
          label="Aceite de motor"
          value={oilValue(
            vehicle.info.engineOil.type,
            vehicle.info.engineOil.quantityLiters,
          )}
        />
        <InfoRow
          label="Aceite de caja"
          value={oilValue(
            vehicle.info.gearboxOil.type,
            vehicle.info.gearboxOil.quantityLiters,
          )}
        />
      </InfoSection>
      <InfoSection serviceType="Caja y transmisión" title="Transmisión">
        <InfoRow label="Tipo" value={vehicle.info.transmission} />
      </InfoSection>
      <InfoSection serviceType="Neumáticos" title="Neumáticos">
        <InfoRow
          label="Delanteros"
          value={tireValue(
            vehicle.info.tires.front.size,
            vehicle.info.tires.front.pressurePsi,
          )}
        />
        <InfoRow
          label="Traseros"
          value={tireValue(
            vehicle.info.tires.rear.size,
            vehicle.info.tires.rear.pressurePsi,
          )}
        />
      </InfoSection>
      <InfoSection serviceType="Luces" title="Luces">
        <InfoGrid
          items={[
            ['Altas', vehicle.info.lights.highBeam || 'A definir'],
            ['Bajas', vehicle.info.lights.lowBeam || 'A definir'],
            ['Antinieblas', vehicle.info.lights.fog || 'A definir'],
          ]}
        />
      </InfoSection>
    </div>
  )
}

function InfoSection({
  serviceType,
  title,
  children,
  className,
}: {
  serviceType: string
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-[18px] border border-neutral-200 bg-card',
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3">
        <ServiceIcon
          type={serviceType}
          className="size-9 rounded-[11px]"
          imageClassName="size-7"
        />
        <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </section>
  )
}

function InfoGrid({ items }: { items: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-4">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <p className="text-xs font-medium text-neutral-500">{label}</p>
          <p className="mt-0.5 truncate text-[15px] font-semibold text-foreground">
            {value}
          </p>
        </div>
      ))}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="max-w-[62%] text-right text-sm font-semibold text-foreground">
        {value}
      </p>
    </div>
  )
}
