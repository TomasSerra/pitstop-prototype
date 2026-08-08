'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { useAuth } from '../auth/auth-store'
import { PageHeading } from '../top-bar'
import { SectionHeader } from '../primitives'
import { cn } from '@/lib/utils'
import {
  Bell,
  Users,
  Lock,
  Download,
  LogOut,
  ChevronRight,
  Smartphone,
  Info,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'

export function ProfileScreen() {
  const {
    user,
    vehicles,
    activeVehicle,
    sharedUsers,
    maintenances,
    maintenancePreferences,
    openSheet,
  } = useStore()
  const { signOut } = useAuth()
  const [notifications, setNotifications] = useState({ push: true, email: false })

  return (
    <div className="mx-auto max-w-2xl space-y-7 px-4 pt-5 lg:max-w-[1200px] lg:px-8 lg:pt-8">
      <PageHeading
        title="Perfil"
        subtitle="Preferencias, accesos y configuración de PitStop"
      />

      <div className="space-y-7 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:gap-y-7 lg:space-y-0">
        {/* User card */}
        <section className="flex items-center gap-4 rounded-[20px] border border-neutral-200 bg-card p-4 shadow-sm lg:col-span-5 lg:row-start-1 lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
          <div className="grid size-16 shrink-0 place-items-center rounded-full bg-red-600 font-display text-xl font-bold text-white">
            {user.initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-bold text-foreground">
              {user.name}
            </h2>
            <p className="truncate text-sm text-neutral-500">{user.email}</p>
          </div>
          <button className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-95 lg:col-start-2 lg:w-fit">
            Editar
          </button>
        </section>

        <section className="space-y-3 lg:col-span-7 lg:col-start-6 lg:row-start-1">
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

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 lg:col-span-5 lg:row-start-2">
          <Stat value={String(vehicles.length)} label="Vehículos" />
          <Stat value={String(maintenances.length)} label="Servicios" />
          <Stat value={String(sharedUsers.length)} label="Compartidos" />
        </div>

        {/* Notifications */}
        <section className="space-y-3 lg:col-span-7 lg:col-start-6 lg:row-start-2">
          <SectionHeader title="Notificaciones" />
          <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
            <SwitchRow
              icon={Bell}
              label="Alertas push"
              description="Recordatorios de mantenimientos próximos"
              checked={notifications.push}
              onChange={() => setNotifications((n) => ({ ...n, push: !n.push }))}
            />
            <div className="border-t border-neutral-200" />
            <SwitchRow
              icon={Smartphone}
              label="Resumen por email"
              description="Recibí un resumen semanal"
              checked={notifications.email}
              onChange={() => setNotifications((n) => ({ ...n, email: !n.email }))}
            />
          </div>
        </section>

        {/* Shared vehicles */}
        <section className="space-y-3 lg:col-span-7 lg:col-start-6 lg:row-start-3">
          <SectionHeader title="Vehículos compartidos" />
          <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
            {sharedUsers.length === 0 ? (
              <p className="p-4 text-sm text-neutral-500">
                Todavía no compartiste ningún vehículo.
              </p>
            ) : (
              sharedUsers.map((s, i) => {
                const vehicle = vehicles.find((v) => v.id === s.vehicleId)
                return (
                  <div
                    key={s.id}
                    className={cn(
                      'flex items-center gap-3 p-4',
                      i !== sharedUsers.length - 1 && 'border-b border-neutral-200',
                    )}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 font-display text-sm font-bold text-neutral-700">
                      {s.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{s.name}</p>
                      <p className="truncate text-xs text-neutral-500">
                        {vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Vehículo'} · {s.role}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
            <button
              onClick={() =>
                activeVehicle &&
                openSheet({ type: 'share', vehicleId: activeVehicle.id })
              }
              disabled={!activeVehicle}
              className="flex w-full items-center gap-3 border-t border-neutral-200 p-4 text-left transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="grid size-10 place-items-center rounded-full bg-red-50 text-red-600">
                <Users className="size-5" />
              </span>
              <span className="flex-1 font-medium text-foreground">Compartir un vehículo</span>
              <ChevronRight className="size-5 text-neutral-400" />
            </button>
          </div>
        </section>

        {/* Settings */}
        <section className="space-y-3 lg:col-span-7 lg:col-start-6 lg:row-start-4">
          <SectionHeader title="Cuenta y app" />
          <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
            <LinkRow icon={Lock} label="Cambiar contraseña" />
            <LinkRow icon={Download} label="Instalar PitStop como app" description="Agregala a tu pantalla de inicio" />
            <LinkRow icon={Info} label="Acerca de PitStop" description="Versión 1.0.0" last />
          </div>
        </section>

        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-red-600/30 bg-card py-3.5 text-[15px] font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-[0.98] lg:col-span-5 lg:row-start-3 lg:self-start"
        >
          <LogOut className="size-5" /> Cerrar sesión
        </button>
      </div>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[18px] border border-neutral-200 bg-card p-4 text-center">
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
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-red-600' : 'bg-neutral-200',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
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
