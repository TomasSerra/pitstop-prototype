'use client'

import Image from 'next/image'
import { useState } from 'react'
import {
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './navigation'
import { useStore, type Tab } from './store'

export function DesktopSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const {
    activeVehicle,
    vehicles,
    view,
    navigate,
    openSheet,
    dueScheduleCount,
  } = useStore()
  const currentTab: Tab = view.name

  const openVehicleControl = () => {
    openSheet(
      vehicles.length > 0 ? { type: 'vehicle-picker' } : { type: 'add-vehicle' },
    )
  }

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-neutral-200 bg-card transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:flex',
        collapsed ? 'w-20' : 'w-64',
      )}
    >
      <button
        type="button"
        onClick={() => setCollapsed((current) => !current)}
        aria-label={collapsed ? 'Expandir barra lateral' : 'Comprimir barra lateral'}
        aria-expanded={!collapsed}
        aria-controls="desktop-sidebar-content"
        title={collapsed ? 'Expandir barra lateral' : 'Comprimir barra lateral'}
        className="absolute -right-4 top-8 z-10 grid size-8 place-items-center rounded-full border border-neutral-200 bg-card text-neutral-500 shadow-sm transition-colors hover:border-neutral-400 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
      >
        {collapsed ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <PanelLeftClose className="size-4" />
        )}
      </button>

      <div
        id="desktop-sidebar-content"
        className={cn(
          'flex min-h-0 flex-1 flex-col py-6 transition-[padding] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          collapsed ? 'px-3' : 'px-5',
        )}
      >
        <div className="flex h-16 items-center justify-center overflow-hidden">
          <Image
            src="/icon.png"
            alt="PitStop"
            width={312}
            height={167}
            priority
            className={cn(
              'w-auto max-w-none object-contain transition-[height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
              collapsed ? 'h-7' : 'h-14',
            )}
          />
        </div>

        <button
          type="button"
          onClick={openVehicleControl}
          aria-label={
            activeVehicle
              ? `Cambiar vehículo. Seleccionado: ${activeVehicle.brand} ${activeVehicle.model}`
              : 'Agregar vehículo'
          }
          title={
            collapsed
              ? activeVehicle
                ? `${activeVehicle.brand} ${activeVehicle.model}`
                : 'Agregar vehículo'
              : undefined
          }
          className={cn(
            'group mt-6 flex w-full min-w-0 items-center rounded-[18px] border border-neutral-200 bg-neutral-50 p-2.5 text-left transition-all hover:border-neutral-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-[0.99]',
            collapsed ? 'justify-center' : 'gap-3',
          )}
        >
          {activeVehicle ? (
            <>
              <span className="relative size-11 shrink-0 overflow-hidden rounded-[13px] bg-neutral-100">
                <Image
                  src={activeVehicle.photo || '/placeholder.svg'}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </span>
              {!collapsed ? (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {activeVehicle.brand} {activeVehicle.model}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-neutral-500">
                    {activeVehicle.plate}
                  </span>
                </span>
              ) : null}
            </>
          ) : collapsed ? (
            <Plus className="size-5 text-red-600" />
          ) : (
            <span className="min-w-0 flex-1 px-1 text-sm font-semibold text-red-600">
              Agregar vehículo
            </span>
          )}
          {!collapsed ? (
            <ChevronDown className="size-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-y-0.5" />
          ) : null}
        </button>

        <nav aria-label="Navegación principal" className="mt-8 space-y-1">
          {NAV_ITEMS.map(({ tab, label, icon: Icon }) => {
            const active = currentTab === tab
            const badge = tab === 'calendario' ? dueScheduleCount : undefined

            return (
              <button
                key={tab}
                type="button"
                onClick={() => navigate({ name: tab })}
                aria-current={active ? 'page' : undefined}
                aria-label={collapsed ? label : undefined}
                title={collapsed ? label : undefined}
                className={cn(
                  'group relative flex min-h-11 w-full items-center rounded-[14px] text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600',
                  collapsed ? 'justify-center px-0' : 'gap-3 px-3.5',
                  active
                    ? 'bg-red-50 text-red-600'
                    : 'text-neutral-500 hover:bg-neutral-100 hover:text-foreground',
                )}
              >
                <Icon
                  className="size-5 shrink-0"
                  strokeWidth={active ? 2.3 : 1.9}
                />
                {!collapsed ? (
                  <span className="flex-1 text-left">{label}</span>
                ) : null}
                {badge && badge > 0 ? (
                  <span
                    className={cn(
                      'grid min-w-5 place-items-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-5 text-white',
                      collapsed && 'absolute right-0.5 top-0.5 min-w-4 px-1 leading-4',
                    )}
                  >
                    {badge > 9 ? '9+' : badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto pt-8">
          <button
            type="button"
            onClick={() =>
              openSheet(
                activeVehicle
                  ? { type: 'register-maintenance' }
                  : { type: 'add-vehicle' },
              )
            }
            aria-label={
              activeVehicle ? 'Registrar mantenimiento' : 'Agregar vehículo'
            }
            title={
              collapsed
                ? activeVehicle
                  ? 'Registrar mantenimiento'
                  : 'Agregar vehículo'
                : undefined
            }
            className={cn(
              'flex min-h-12 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 active:scale-[0.98]',
              collapsed ? 'mx-auto w-12 px-0' : 'w-full gap-2 px-4',
            )}
          >
            <Plus className="size-5" strokeWidth={2.4} />
            {!collapsed
              ? activeVehicle
                ? 'Registrar mantenimiento'
                : 'Agregar vehículo'
              : null}
          </button>
        </div>
      </div>
    </aside>
  )
}
