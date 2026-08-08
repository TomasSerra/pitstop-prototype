'use client'

import Image from 'next/image'
import { useStore } from './store'
import { cn } from '@/lib/utils'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function AppHeader() {
  const { activeVehicle, vehicles, openSheet } = useStore()

  const openVehicleControl = () => {
    openSheet(
      vehicles.length > 0 ? { type: 'vehicle-picker' } : { type: 'add-vehicle' },
    )
  }

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-neutral-200/70 bg-neutral-50/92 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-4 px-4">
        <Image
          src="/icon.png"
          alt="PitStop"
          width={312}
          height={167}
          priority
          className="h-12 w-auto shrink-0 object-contain"
        />

        <button
          type="button"
          onClick={openVehicleControl}
          aria-label={
            activeVehicle
              ? `Cambiar vehículo. Seleccionado: ${activeVehicle.brand} ${activeVehicle.model}`
              : 'Agregar vehículo'
          }
          className="flex min-w-0 max-w-[58%] items-center gap-2 rounded-full border border-neutral-200 bg-card py-1.5 pl-1.5 pr-3 shadow-sm transition-all hover:border-neutral-400 active:scale-[0.98]"
        >
          {activeVehicle ? (
            <>
              <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-neutral-100">
                <Image
                  src={activeVehicle.photo || '/placeholder.svg'}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                {activeVehicle.brand} {activeVehicle.model}
              </span>
            </>
          ) : (
            <span className="px-1 text-sm font-semibold text-red-600">
              Agregar vehículo
            </span>
          )}
          <ChevronDown className="size-4 shrink-0 text-neutral-400" />
        </button>
      </div>
    </header>
  )
}

export function PageHeading({
  title,
  subtitle,
  action,
  className,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-foreground text-balance">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-neutral-500 text-pretty">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function IconAction({
  icon: Icon,
  label,
  onClick,
  className,
}: {
  icon: LucideIcon
  label: string
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'grid size-9 place-items-center rounded-full text-foreground transition-colors hover:bg-neutral-100 active:scale-95',
        className,
      )}
    >
      <Icon className="size-[22px]" strokeWidth={1.9} />
    </button>
  )
}
