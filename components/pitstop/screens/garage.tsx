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
import { FrequencyItem, WishlistRow } from '../cards'
import { ServiceIcon } from '../service-icon'
import { scheduleMetrics } from '@/lib/pitstop/helpers'
import { cn } from '@/lib/utils'
import type { Vehicle } from '@/lib/pitstop/types'
import {
  CarFront,
  Gift,
  MoreVertical,
  Pencil,
  Plus,
  Share2,
  Trash2,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

const TABS: { key: GarageTab; label: string }[] = [
  { key: 'info', label: 'Información' },
  { key: 'recomendados', label: 'Recomendados' },
  { key: 'deseos', label: 'Deseos' },
]

export function GarageScreen() {
  const {
    activeVehicle,
    activeSchedules,
    maintenancePreferences,
    garageTab,
    setGarageTab,
    wishlist,
    openSheet,
    toggleWishlist,
    removeWishlist,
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

  const wishes = wishlist.filter((item) => item.vehicleId === activeVehicle.id)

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

      <div className="lg:grid lg:grid-cols-[minmax(320px,420px)_minmax(0,1fr)] lg:items-start lg:gap-6 xl:gap-8">
        <section className="mt-4 overflow-hidden rounded-[24px] border border-neutral-200 bg-card shadow-md lg:sticky lg:top-8 lg:self-start">
          <div className="relative aspect-[16/9] bg-neutral-100 lg:aspect-[4/3]">
            <Image
              src={activeVehicle.photo || '/placeholder.svg'}
              alt={`${activeVehicle.brand} ${activeVehicle.model}`}
              fill
              sizes="(max-width: 672px) calc(100vw - 32px), (max-width: 1279px) 320px, 420px"
              className="object-cover"
              priority
            />
            <div className="absolute left-4 top-4">
              <StatusChip status={overallStatus} />
            </div>
          </div>
          <div className="flex items-end justify-between gap-4 p-5 lg:flex-col lg:items-start">
            <div className="min-w-0">
              <h2 className="truncate font-display text-2xl font-bold text-foreground">
                {activeVehicle.brand} {activeVehicle.model}
              </h2>
              <p className="text-sm text-neutral-500">
                {activeVehicle.year} · {activeVehicle.fuel}
                {activeVehicle.nickname ? ` · “${activeVehicle.nickname}”` : ''}
              </p>
            </div>
            <div className="shrink-0 text-right lg:w-full lg:border-t lg:border-neutral-200 lg:pt-4 lg:text-left">
              <Odometer value={activeVehicle.mileage} />
              <button
                type="button"
                onClick={() =>
                  openSheet({ type: 'update-km', vehicleId: activeVehicle.id })
                }
                className="mt-1 text-xs font-semibold text-red-600 hover:underline"
              >
                Actualizar km
              </button>
            </div>
          </div>
        </section>

        <div className="min-w-0 lg:mt-4">
          <div className="no-scrollbar sticky top-16 z-20 -mx-4 mt-5 flex gap-1 overflow-x-auto border-b border-neutral-200 bg-neutral-50/92 px-4 backdrop-blur-xl lg:top-0 lg:mx-0 lg:mt-0 lg:px-0">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setGarageTab(tab.key)}
                className={cn(
                  'relative shrink-0 px-3 py-3 text-sm font-semibold transition-colors',
                  garageTab === tab.key
                    ? 'text-foreground'
                    : 'text-neutral-400 hover:text-neutral-700',
                )}
              >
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

            {garageTab === 'deseos' ? (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <PillButton
                    variant="secondary"
                    className="h-10"
                    onClick={() =>
                      openSheet({ type: 'add-wishlist', vehicleId: activeVehicle.id })
                    }
                  >
                    <Plus className="size-4" /> Agregar deseo
                  </PillButton>
                </div>
                {wishes.length === 0 ? (
                  <EmptyState
                    icon={Gift}
                    title="Lista de deseos vacía"
                    subtitle="Anotá las mejoras, accesorios o repuestos que querés para este vehículo."
                  />
                ) : (
                  <div className="space-y-2.5 min-[1360px]:grid min-[1360px]:grid-cols-2 min-[1360px]:gap-3 min-[1360px]:space-y-0">
                    {wishes.map((wish) => (
                      <WishlistRow
                        key={wish.id}
                        item={wish}
                        onToggle={() => toggleWishlist(wish.id)}
                        onRemove={() => removeWishlist(wish.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : null}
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
