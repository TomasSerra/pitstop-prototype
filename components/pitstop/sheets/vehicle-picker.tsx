'use client'

import Image from 'next/image'
import { useStore } from '@/components/pitstop/store'
import { BottomSheet } from '@/components/pitstop/bottom-sheet'
import { formatKm } from '@/lib/pitstop/helpers'
import { PillButton } from '../primitives'
import { Plus } from 'lucide-react'

export function VehiclePickerSheet() {
  const {
    sheet,
    closeSheet,
    vehicles,
    activeVehicleId,
    setActiveVehicle,
    openSheet,
  } =
    useStore()
  const open = sheet?.type === 'vehicle-picker'

  return (
    <BottomSheet
      open={open}
      onClose={closeSheet}
      title="Elegir vehículo"
      footer={
        <PillButton
          variant="secondary"
          className="w-full"
          onClick={() => openSheet({ type: 'add-vehicle' })}
        >
          <Plus className="size-5" /> Agregar vehículo
        </PillButton>
      }
    >
      <div className="flex flex-col gap-2 pb-2">
        {vehicles.map((v) => {
          const active = v.id === activeVehicleId
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                setActiveVehicle(v.id)
                closeSheet()
              }}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                active
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card hover:bg-muted'
              }`}
            >
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                  src={v.photo || '/placeholder.svg'}
                  alt={`${v.brand} ${v.model}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {v.brand} {v.model}
                </p>
                <p className="text-sm text-muted-foreground">
                  {v.year} · {formatKm(v.mileage)}
                </p>
              </div>
              {active ? (
                <span className="text-sm font-medium text-primary">Activo</span>
              ) : null}
            </button>
          )
        })}
      </div>
    </BottomSheet>
  )
}
