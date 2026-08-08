'use client'

import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { PillButton } from '../primitives'
import { AlertTriangle } from 'lucide-react'

export function DeleteVehicleConfirm({
  vehicleId,
  onClose,
}: {
  vehicleId: string
  onClose: () => void
}) {
  const { vehicles, deleteVehicle } = useStore()
  const vehicle = vehicles.find((item) => item.id === vehicleId)
  if (!vehicle) return null

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Eliminar vehículo"
      description="Esta acción también elimina su historial y sus programaciones"
      footer={
        <PillButton
          variant="destructive"
          onClick={() => {
            deleteVehicle(vehicle.id)
            onClose()
          }}
          className="w-full"
        >
          Eliminar definitivamente
        </PillButton>
      }
    >
      <div className="flex items-start gap-3.5 rounded-[16px] bg-red-50 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-red-600 text-white">
          <AlertTriangle className="size-5" />
        </span>
        <p className="text-sm leading-relaxed text-neutral-700">
          Vas a eliminar el{' '}
          <strong className="font-semibold text-foreground">
            {vehicle.brand} {vehicle.model}
          </strong>{' '}
          y todos los datos asociados. No se puede deshacer.
        </p>
      </div>
    </BottomSheet>
  )
}
