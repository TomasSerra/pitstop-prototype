'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { useAuth } from '../auth/auth-store'
import { PageHeading } from '../top-bar'
import { SectionHeader } from '../primitives'
import { cn } from '@/lib/utils'
import {
  Bell,
  Lock,
  Download,
  LogOut,
  ChevronRight,
  Info,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'

export function ProfileScreen() {
  const {
    user,
    vehicles,
    maintenances,
    maintenancePreferences,
    openSheet,
  } = useStore()
  const { signOut } = useAuth()
  const [pushNotifications, setPushNotifications] = useState(true)

  return (
    <div className="mx-auto max-w-2xl space-y-7 px-4 pt-5 lg:max-w-[1200px] lg:px-8 lg:pt-8">
      <PageHeading
        title="Perfil"
        subtitle="Preferencias, accesos y configuración de PitStop"
      />

      <div className="space-y-7">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          {/* User card */}
          <section className="relative rounded-[20px] border border-neutral-200 bg-card p-5 shadow-sm">
            <button
              type="button"
              onClick={signOut}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-95"
            >
              <LogOut className="size-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-4 pr-10">
              <div className="grid size-16 shrink-0 place-items-center rounded-full bg-red-600 font-display text-xl font-bold text-white">
                {user.initials}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-display text-lg font-bold text-foreground">
                  {user.name}
                </h2>
                <p className="break-all text-sm text-neutral-500">{user.email}</p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-3 lg:items-stretch">
            <Stat value={String(vehicles.length)} label="Vehículos" />
            <Stat value={String(maintenances.length)} label="Servicios" />
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-2 lg:items-start lg:gap-x-8">
          <section className="space-y-3 lg:col-start-1 lg:row-start-1">
            <SectionHeader title="Avisos de mantenimiento" />
            <button
              type="button"
              onClick={() => openSheet({ type: 'maintenance-preferences' })}
              className="flex w-full items-center gap-3 rounded-[18px] border border-neutral-200 bg-card p-4 text-left transition-colors hover:bg-neutral-100"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-700">
                <SlidersHorizontal className="size-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">Anticipación</p>
                <p className="truncate text-xs text-neutral-500">
                  {maintenancePreferences.thresholdDays} días o{' '}
                  {maintenancePreferences.thresholdKm.toLocaleString('es-AR')} km antes
                </p>
              </div>
              <ChevronRight className="size-5 text-neutral-400" />
            </button>
          </section>

          {/* Notifications */}
          <section className="space-y-3 lg:col-start-1 lg:row-start-2">
            <SectionHeader title="Notificaciones" />
            <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
              <SwitchRow
                icon={Bell}
                label="Alertas push"
                description="Recordatorios de mantenimientos próximos"
                checked={pushNotifications}
                onChange={() => setPushNotifications((enabled) => !enabled)}
              />
            </div>
          </section>

          {/* Settings */}
          <section className="space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <SectionHeader title="Cuenta y app" />
            <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
              <LinkRow icon={Lock} label="Cambiar contraseña" />
              <LinkRow icon={Download} label="Instalar PitStop como app" description="Agregala a tu pantalla de inicio" />
              <LinkRow icon={Info} label="Acerca de PitStop" description="Versión 1.0.0" last />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[18px] border border-neutral-200 bg-card p-4 text-center lg:flex lg:flex-col lg:justify-center">
      <p className="font-display text-2xl font-bold text-foreground">{value}</p>
      <p className="mt-0.5 text-xs text-neutral-500">{label}</p>
    </div>
  )
}

function SwitchRow({
  icon: Icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon: LucideIcon
  label: string
  description: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-700">
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">{label}</p>
        <p className="truncate text-xs text-neutral-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2',
          checked ? 'bg-red-600' : 'bg-neutral-200',
        )}
      >
        <span
          className={cn(
            'absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  )
}

function LinkRow({
  icon: Icon,
  label,
  description,
  last,
}: {
  icon: LucideIcon
  label: string
  description?: string
  last?: boolean
}) {
  return (
    <button
      className={cn(
        'flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-neutral-100',
        !last && 'border-b border-neutral-200',
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-700">
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">{label}</p>
        {description ? <p className="truncate text-xs text-neutral-500">{description}</p> : null}
      </div>
      <ChevronRight className="size-5 text-neutral-400" />
    </button>
  )
}
