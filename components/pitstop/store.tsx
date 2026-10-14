'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import * as mock from '@/lib/pitstop/mock-data'
import { useAuth, type AuthUser } from './auth/auth-store'
import { scheduleMetrics, todayISO, uid } from '@/lib/pitstop/helpers'
import { categoryNameError, editWish, uncategorizeWishes } from '@/lib/pitstop/wishlist'
import { DEFAULT_FREQUENCIES } from '@/lib/pitstop/services'
import type {
  Maintenance,
  MaintenancePreferences,
  MaintenanceSchedule,
  SharedUser,
  Vehicle,
  WishlistItem,
  WishlistCategory,
} from '@/lib/pitstop/types'

export type Tab = 'inicio' | 'garage' | 'calendario' | 'perfil'
export type GarageTab = 'info' | 'recomendados' | 'deseos'
export type View = { name: Tab }

export type Sheet =
  | { type: 'add-vehicle' }
  | { type: 'edit-vehicle'; vehicleId: string }
  | { type: 'confirm-delete-vehicle'; vehicleId: string }
  | { type: 'register-maintenance'; maintenanceId?: string; scheduleId?: string }
  | { type: 'maintenance-detail'; maintenanceId: string }
  | { type: 'add-schedule' }
  | { type: 'edit-schedule'; scheduleId: string }
  | { type: 'schedule-detail'; scheduleId: string }
  | { type: 'day-maintenance-list'; date: string }
  | { type: 'maintenance-preferences' }
  | { type: 'update-km'; vehicleId: string }
  | { type: 'add-wishlist'; vehicleId: string; categoryId?: string }
  | { type: 'edit-wishlist'; itemId: string }
  | { type: 'wishlist-category'; vehicleId: string; categoryId?: string }
  | { type: 'confirm-delete-wishlist'; itemId: string }
  | { type: 'confirm-delete-wishlist-category'; categoryId: string }
  | { type: 'share'; vehicleId: string }
  | { type: 'vehicle-picker' }
  | null

export type Toast = { id: string; message: string }

type NewSchedule = {
  vehicleId: string
  type: string
  intervalKm?: number
  intervalMonths?: number
}

type Store = {
  vehicles: Vehicle[]
  maintenances: Maintenance[]
  schedules: MaintenanceSchedule[]
  maintenancePreferences: MaintenancePreferences
  wishlist: WishlistItem[]
  wishlistCategories: WishlistCategory[]
  sharedUsers: SharedUser[]
  user: AuthUser
  activeVehicleId: string | null
  activeVehicle: Vehicle | null
  activeSchedules: MaintenanceSchedule[]
  dueScheduleCount: number
  view: View
  garageTab: GarageTab
  sheet: Sheet
  toasts: Toast[]
  navigate: (view: View) => void
  setGarageTab: (tab: GarageTab) => void
  setActiveVehicle: (id: string) => void
  openSheet: (sheet: Exclude<Sheet, null>) => void
  closeSheet: () => void
  toast: (message: string) => void
  dismissToast: (id: string) => void
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void
  deleteVehicle: (id: string) => void
  addMaintenance: (maintenance: Omit<Maintenance, 'id'>) => void
  updateMaintenance: (id: string, patch: Partial<Maintenance>) => void
  addSchedule: (schedule: NewSchedule) => void
  updateSchedule: (id: string, patch: Partial<MaintenanceSchedule>) => void
  updateMaintenancePreferences: (preferences: MaintenancePreferences) => void
  addWishlist: (item: Omit<WishlistItem, 'id' | 'bought'>) => void
  updateWishlist: (id: string, patch: Partial<Omit<WishlistItem, 'id' | 'vehicleId' | 'bought'>>) => void
  saveWishlistCategory: (vehicleId: string, name: string, categoryId?: string) => string | undefined
  removeWishlistCategory: (id: string) => void
  toggleWishlist: (id: string) => void
  removeWishlist: (id: string) => void
  addShared: (user: Omit<SharedUser, 'id'>) => void
  removeShared: (id: string) => void
}

const StoreContext = createContext<Store | null>(null)

function missingDefaultSchedules(
  vehicle: Vehicle,
  existing: MaintenanceSchedule[],
): MaintenanceSchedule[] {
  return DEFAULT_FREQUENCIES.filter(
    (frequency) =>
      !existing.some(
        (schedule) =>
          schedule.vehicleId === vehicle.id &&
          schedule.type.toLocaleLowerCase('es-AR') ===
            frequency.type.toLocaleLowerCase('es-AR'),
      ),
  ).map((frequency, index) => ({
    ...frequency,
    id: `default-${vehicle.id}-${index}`,
    vehicleId: vehicle.id,
    baseDate: todayISO(),
    baseMileage: vehicle.mileage,
  }))
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user: authUser } = useAuth()
  const [vehicles, setVehicles] = useState<Vehicle[]>(mock.vehicles)
  const [maintenances, setMaintenances] = useState<Maintenance[]>(mock.maintenances)
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>(() => [
    ...mock.schedules,
    ...mock.vehicles.flatMap((vehicle) =>
      missingDefaultSchedules(vehicle, mock.schedules),
    ),
  ])
  const [maintenancePreferences, setMaintenancePreferences] =
    useState<MaintenancePreferences>({ thresholdDays: 30, thresholdKm: 1500 })
  const [wishlist, setWishlist] = useState<WishlistItem[]>(mock.wishlist)
  const [wishlistCategories, setWishlistCategories] = useState<WishlistCategory[]>(mock.wishlistCategories)
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>(mock.sharedUsers)

  const [view, setView] = useState<View>({ name: 'inicio' })
  const [garageTab, setGarageTab] = useState<GarageTab>('info')
  const [sheet, setSheet] = useState<Sheet>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(
    mock.vehicles[0]?.id ?? null,
  )

  const activeVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === activeVehicleId) ?? null,
    [vehicles, activeVehicleId],
  )

  const activeSchedules = useMemo(
    () => schedules.filter((schedule) => schedule.vehicleId === activeVehicleId),
    [schedules, activeVehicleId],
  )

  const dueScheduleCount = useMemo(() => {
    if (!activeVehicle) return 0
    return activeSchedules.filter(
      (schedule) =>
        scheduleMetrics(schedule, activeVehicle.mileage, maintenancePreferences)
          .status !== 'al-dia',
    ).length
  }, [activeSchedules, activeVehicle, maintenancePreferences])

  const toast = useCallback((message: string) => {
    const id = uid('toast')
    setToasts((current) => [...current, { id, message }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, 2600)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const navigate = useCallback((nextView: View) => {
    setView(nextView)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }, [])

  const setActiveVehicle = useCallback((id: string) => {
    setActiveVehicleId(id)
  }, [])

  const openSheet = useCallback((nextSheet: Exclude<Sheet, null>) => {
    setSheet(nextSheet)
  }, [])

  const closeSheet = useCallback(() => setSheet(null), [])

  const addVehicle = useCallback(
    (vehicle: Omit<Vehicle, 'id'>) => {
      const id = uid('v')
      setVehicles((current) => [...current, { ...vehicle, id }])
      setSchedules((current) => [
        ...current,
        ...missingDefaultSchedules({ ...vehicle, id }, current),
      ])
      setActiveVehicleId(id)
      toast('Vehículo agregado')
    },
    [toast],
  )

  const updateVehicle = useCallback(
    (id: string, patch: Partial<Vehicle>) => {
      setVehicles((current) =>
        current.map((vehicle) =>
          vehicle.id === id ? { ...vehicle, ...patch } : vehicle,
        ),
      )
      toast('Cambios guardados')
    },
    [toast],
  )

  const deleteVehicle = useCallback(
    (id: string) => {
      const remaining = vehicles.filter((vehicle) => vehicle.id !== id)
      setVehicles(remaining)
      setMaintenances((current) =>
        current.filter((maintenance) => maintenance.vehicleId !== id),
      )
      setSchedules((current) =>
        current.filter((schedule) => schedule.vehicleId !== id),
      )
      setWishlist((current) => current.filter((item) => item.vehicleId !== id))
      setSharedUsers((current) => current.filter((user) => user.vehicleId !== id))
      setWishlistCategories((current) => current.filter((category) => category.vehicleId !== id))
      setActiveVehicleId((current) =>
        current === id ? (remaining[0]?.id ?? null) : current,
      )
      setGarageTab('info')
      toast('Vehículo eliminado')
    },
    [toast, vehicles],
  )

  const updateScheduleBaseline = useCallback(
    (maintenance: Omit<Maintenance, 'id'> | Maintenance) => {
      setSchedules((current) =>
        current.map((schedule) => {
          const isLinked = maintenance.scheduleId === schedule.id
          const isUniqueType =
            !maintenance.scheduleId &&
            schedule.vehicleId === maintenance.vehicleId &&
            schedule.type === maintenance.type
          return isLinked || isUniqueType
            ? {
                ...schedule,
                baseDate: maintenance.date,
                baseMileage: maintenance.mileage,
              }
            : schedule
        }),
      )
    },
    [],
  )

  const addMaintenance = useCallback(
    (maintenance: Omit<Maintenance, 'id'>) => {
      setMaintenances((current) => [
        { ...maintenance, id: uid('m') },
        ...current,
      ])
      setVehicles((current) =>
        current.map((vehicle) =>
          vehicle.id === maintenance.vehicleId &&
          maintenance.mileage > vehicle.mileage
            ? { ...vehicle, mileage: maintenance.mileage }
            : vehicle,
        ),
      )
      updateScheduleBaseline(maintenance)
      toast('Servicio registrado')
    },
    [toast, updateScheduleBaseline],
  )

  const updateMaintenance = useCallback(
    (id: string, patch: Partial<Maintenance>) => {
      const existing = maintenances.find((maintenance) => maintenance.id === id)
      if (!existing) return
      const updated = { ...existing, ...patch }
      setMaintenances((current) =>
        current.map((maintenance) =>
          maintenance.id === id ? updated : maintenance,
        ),
      )
      updateScheduleBaseline(updated)
      toast('Servicio actualizado')
    },
    [maintenances, toast, updateScheduleBaseline],
  )

  const addSchedule = useCallback(
    (schedule: NewSchedule) => {
      const duplicate = schedules.some(
        (existing) =>
          existing.vehicleId === schedule.vehicleId &&
          existing.type.toLocaleLowerCase('es-AR') ===
            schedule.type.toLocaleLowerCase('es-AR'),
      )
      if (duplicate) {
        toast('Ese servicio ya tiene una frecuencia')
        return
      }
      const latest = [...maintenances]
        .filter(
          (maintenance) =>
            maintenance.vehicleId === schedule.vehicleId &&
            maintenance.type === schedule.type,
        )
        .sort((a, b) => b.date.localeCompare(a.date))[0]
      const vehicle = vehicles.find((item) => item.id === schedule.vehicleId)
      setSchedules((current) => [
        ...current,
        {
          ...schedule,
          id: uid('schedule'),
          baseDate: latest?.date ?? todayISO(),
          baseMileage: latest?.mileage ?? vehicle?.mileage ?? 0,
        },
      ])
      toast('Frecuencia creada')
    },
    [maintenances, schedules, toast, vehicles],
  )

  const updateSchedule = useCallback(
    (id: string, patch: Partial<MaintenanceSchedule>) => {
      setSchedules((current) =>
        current.map((schedule) =>
          schedule.id === id ? { ...schedule, ...patch } : schedule,
        ),
      )
      toast('Frecuencia actualizada')
    },
    [toast],
  )

  const updateMaintenancePreferences = useCallback(
    (preferences: MaintenancePreferences) => {
      setMaintenancePreferences(preferences)
      toast('Anticipación actualizada')
    },
    [toast],
  )

  const addWishlist = useCallback(
    (item: Omit<WishlistItem, 'id' | 'bought'>) => {
      setWishlist((current) => [
        ...current,
        { ...item, id: uid('w'), bought: false },
      ])
      toast('Agregado a la lista de deseos')
    },
    [toast],
  )

  const updateWishlist = useCallback((id: string, patch: Partial<Omit<WishlistItem, 'id' | 'vehicleId' | 'bought'>>) => {
    setWishlist((current) => editWish(current, id, patch))
    toast('Deseo actualizado')
  }, [toast])

  const saveWishlistCategory = useCallback((vehicleId: string, name: string, categoryId?: string) => {
    const error = categoryNameError(wishlistCategories, vehicleId, name, categoryId)
    if (error) return error
    setWishlistCategories((current) => categoryId
      ? current.map((category) => category.id === categoryId && category.vehicleId === vehicleId ? { ...category, name: name.trim() } : category)
      : [...current, { id: uid('wc'), vehicleId, name: name.trim() }])
    toast(categoryId ? 'Categoría actualizada' : 'Categoría creada')
  }, [wishlistCategories, toast])

  const removeWishlistCategory = useCallback((id: string) => {
    setWishlistCategories((current) => current.filter((category) => category.id !== id))
    setWishlist((current) => uncategorizeWishes(current, id))
    toast('Categoría eliminada. Sus deseos siguen en Sin categoría')
  }, [toast])

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((current) =>
      current.map((item) =>
        item.id === id ? { ...item, bought: !item.bought } : item,
      ),
    )
  }, [])

  const removeWishlist = useCallback((id: string) => {
    setWishlist((current) => current.filter((item) => item.id !== id))
  }, [])

  const addShared = useCallback(
    (user: Omit<SharedUser, 'id'>) => {
      setSharedUsers((current) => [...current, { ...user, id: uid('s') }])
      toast('Invitación enviada')
    },
    [toast],
  )

  const removeShared = useCallback((id: string) => {
    setSharedUsers((current) => current.filter((user) => user.id !== id))
  }, [])

  const value: Store = {
    vehicles,
    maintenances,
    schedules,
    maintenancePreferences,
    wishlist,
    wishlistCategories,
    sharedUsers,
    user: authUser ?? mock.currentUser,
    activeVehicleId,
    activeVehicle,
    activeSchedules,
    dueScheduleCount,
    view,
    garageTab,
    sheet,
    toasts,
    navigate,
    setGarageTab,
    setActiveVehicle,
    openSheet,
    closeSheet,
    toast,
    dismissToast,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addMaintenance,
    updateMaintenance,
    addSchedule,
    updateSchedule,
    updateMaintenancePreferences,
    addWishlist,
    updateWishlist,
    saveWishlistCategory,
    removeWishlistCategory,
    toggleWishlist,
    removeWishlist,
    addShared,
    removeShared,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used within StoreProvider')
  return context
}
