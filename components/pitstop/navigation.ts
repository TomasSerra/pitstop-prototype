import type { LucideIcon } from 'lucide-react'
import { CalendarDays, Car, Home, User } from 'lucide-react'
import type { Tab } from './store'

export const NAV_ITEMS: {
  tab: Tab
  label: string
  icon: LucideIcon
}[] = [
  { tab: 'inicio', label: 'Inicio', icon: Home },
  { tab: 'garage', label: 'Garage', icon: Car },
  { tab: 'calendario', label: 'Calendario', icon: CalendarDays },
  { tab: 'perfil', label: 'Perfil', icon: User },
]
