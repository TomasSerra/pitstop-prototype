'use client'

import { useStore } from '@/components/pitstop/store'
import { VehicleForm } from './vehicle-form'
import { MaintenanceForm } from './maintenance-form'
import { UpdateKmForm } from './update-km-form'
import { WishlistForm } from './wishlist-form'
import { WishlistCategoryForm, WishlistDeleteConfirm } from './wishlist-category-form'
import { ShareForm } from './share-form'
import { VehiclePickerSheet } from './vehicle-picker'
import { ScheduleForm } from './schedule-form'
import { MaintenanceDetail } from './maintenance-detail'
import { ScheduleDetail } from './schedule-detail'
import { PreferencesForm } from './preferences-form'
import { DeleteVehicleConfirm } from './delete-vehicle-confirm'
import { DayMaintenanceList } from './day-maintenance-list'

export function SheetsHost() {
  const { sheet, closeSheet, vehicles, wishlist } = useStore()

  if (!sheet) {
    return <VehiclePickerSheet />
  }

  switch (sheet.type) {
    case 'add-vehicle':
      return <VehicleForm mode="add" onClose={closeSheet} />
    case 'edit-vehicle': {
      const vehicle = vehicles.find((v) => v.id === sheet.vehicleId)
      return <VehicleForm mode="edit" vehicle={vehicle} onClose={closeSheet} />
    }
    case 'confirm-delete-vehicle':
      return (
        <DeleteVehicleConfirm
          vehicleId={sheet.vehicleId}
          onClose={closeSheet}
        />
      )
    case 'register-maintenance':
      return (
        <MaintenanceForm
          maintenanceId={sheet.maintenanceId}
          scheduleId={sheet.scheduleId}
          onClose={closeSheet}
        />
      )
    case 'maintenance-detail':
      return (
        <MaintenanceDetail
          maintenanceId={sheet.maintenanceId}
          onClose={closeSheet}
        />
      )
    case 'add-schedule':
      return <ScheduleForm onClose={closeSheet} />
    case 'edit-schedule':
      return (
        <ScheduleForm scheduleId={sheet.scheduleId} onClose={closeSheet} />
      )
    case 'schedule-detail':
      return (
        <ScheduleDetail scheduleId={sheet.scheduleId} onClose={closeSheet} />
      )
    case 'day-maintenance-list':
      return <DayMaintenanceList date={sheet.date} onClose={closeSheet} />
    case 'maintenance-preferences':
      return <PreferencesForm onClose={closeSheet} />
    case 'update-km':
      return <UpdateKmForm vehicleId={sheet.vehicleId} onClose={closeSheet} />
    case 'add-wishlist':
      return <WishlistForm key={`add-${sheet.vehicleId}-${sheet.categoryId ?? ''}`} vehicleId={sheet.vehicleId} categoryId={sheet.categoryId} onClose={closeSheet} />
    case 'edit-wishlist': {
      const item = wishlist.find((wish) => wish.id === sheet.itemId)
      return item ? <WishlistForm key={item.id} vehicleId={item.vehicleId} itemId={item.id} onClose={closeSheet} /> : null
    }
    case 'wishlist-category':
      return <WishlistCategoryForm key={sheet.categoryId ?? sheet.vehicleId} vehicleId={sheet.vehicleId} categoryId={sheet.categoryId} onClose={closeSheet} />
    case 'confirm-delete-wishlist':
      return <WishlistDeleteConfirm itemId={sheet.itemId} onClose={closeSheet} />
    case 'confirm-delete-wishlist-category':
      return <WishlistDeleteConfirm categoryId={sheet.categoryId} onClose={closeSheet} />
    case 'share':
      return <ShareForm vehicleId={sheet.vehicleId} onClose={closeSheet} />
    case 'vehicle-picker':
      return <VehiclePickerSheet />
    default:
      return null
  }
}
