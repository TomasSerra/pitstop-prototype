'use client'

import { useStore } from './store'
import { DashboardScreen } from './screens/dashboard'
import { GarageScreen } from './screens/garage'
import { CalendarScreen } from './screens/calendar'
import { ProfileScreen } from './screens/profile'
import { FloatingNavbar } from './floating-navbar'
import { SheetsHost } from './sheets/sheets-host'
import { ToastHost } from './toast-host'
import { AppHeader } from './top-bar'
import { DesktopSidebar } from './desktop-sidebar'

function CurrentScreen() {
  const { view } = useStore()
  switch (view.name) {
    case 'inicio':
      return <DashboardScreen />
    case 'garage':
      return <GarageScreen />
    case 'calendario':
      return <CalendarScreen />
    case 'perfil':
      return <ProfileScreen />
    default:
      return <DashboardScreen />
  }
}

export function AppShell() {
  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background lg:max-w-none lg:flex-row">
      <DesktopSidebar />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="min-w-0 flex-1 pb-28 lg:pb-10">
          <CurrentScreen />
        </main>
      </div>
      <FloatingNavbar />
      <SheetsHost />
      <ToastHost />
    </div>
  )
}
