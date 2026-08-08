'use client'

import { cn } from '@/lib/utils'
import { useStore, type Tab } from './store'
import { NAV_ITEMS } from './navigation'
import { Home, Plus } from 'lucide-react'

export function FloatingNavbar() {
  const { view, navigate, openSheet, dueScheduleCount, activeVehicle } = useStore()
  const currentTab: Tab = view.name

  return (
    <nav
      aria-label="Navegación principal"
      className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-3 lg:hidden"
    >
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-1 rounded-full border border-neutral-200/70 bg-white/80 p-1.5 shadow-lg backdrop-blur-xl">
        <NavButton {...NAV_ITEMS[0]} active={currentTab === NAV_ITEMS[0].tab} onClick={() => navigate({ name: NAV_ITEMS[0].tab } as never)} />
        <NavButton {...NAV_ITEMS[1]} active={currentTab === NAV_ITEMS[1].tab} onClick={() => navigate({ name: NAV_ITEMS[1].tab } as never)} />

        <div className="flex flex-1 justify-center">
          <button
            onClick={() =>
              openSheet(
                activeVehicle
                  ? { type: 'register-maintenance' }
                  : { type: 'add-vehicle' },
              )
            }
            aria-label="Registrar mantenimiento"
            className="grid size-13 -translate-y-3 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-red-600/30 transition-transform hover:bg-red-700 active:scale-95"
            style={{ width: 52, height: 52 }}
          >
            <Plus className="size-6" strokeWidth={2.5} />
          </button>
        </div>

        <NavButton
          {...NAV_ITEMS[2]}
          active={currentTab === NAV_ITEMS[2].tab}
          badge={dueScheduleCount}
          onClick={() => navigate({ name: NAV_ITEMS[2].tab } as never)}
        />
        <NavButton {...NAV_ITEMS[3]} active={currentTab === NAV_ITEMS[3].tab} onClick={() => navigate({ name: NAV_ITEMS[3].tab } as never)} />
      </div>
    </nav>
  )
}

function NavButton({
  label,
  icon: Icon,
  active,
  badge,
  onClick,
}: {
  label: string
  icon: typeof Home
  active: boolean
  badge?: number
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 transition-colors',
        active ? 'text-red-600' : 'text-neutral-400 hover:text-neutral-700',
      )}
    >
      <span className="relative">
        <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 1.9} />
        {badge && badge > 0 ? (
          <span className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">
            {badge > 9 ? '9+' : badge}
          </span>
        ) : null}
      </span>
      <span className="text-[11px] font-semibold">{label}</span>
    </button>
  )
}
