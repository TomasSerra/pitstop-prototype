'use client'

import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { PillButton } from '../primitives'
import { ServiceIcon } from '../service-icon'
import { formatCurrency, formatDate, formatKm } from '@/lib/pitstop/helpers'
import { cn } from '@/lib/utils'
import { MoreVertical, Pencil } from 'lucide-react'

export function MaintenanceDetail({
  maintenanceId,
  onClose,
}: {
  maintenanceId: string
  onClose: () => void
}) {
  const { maintenances, openSheet } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const maintenance = maintenances.find((item) => item.id === maintenanceId)

  useEffect(() => {
    if (!menuOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('pointerdown', closeOutside)
    return () => window.removeEventListener('pointerdown', closeOutside)
  }, [menuOpen])

  if (!maintenance) return null
  return (
    <BottomSheet
      open
      onClose={onClose}
      title={maintenance.type}
      description="Servicio completado"
      action={
        <div ref={menuRef} className="relative z-30">
          <button
            type="button"
            aria-label="Opciones del mantenimiento"
            onClick={(event) => {
              event.stopPropagation()
              setMenuOpen((open) => !open)
            }}
            className="grid size-9 place-items-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
          >
            <MoreVertical className="size-5" />
          </button>
          {menuOpen ? (
            <div
              className="animate-fade-in absolute right-0 top-11 z-30 w-40 overflow-hidden rounded-[14px] border border-neutral-200 bg-card py-1.5 shadow-lg"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  openSheet({
                    type: 'register-maintenance',
                    maintenanceId: maintenance.id,
                  })
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-neutral-100"
              >
                <Pencil className="size-4" /> Editar
              </button>
            </div>
          ) : null}
        </div>
      }
      footer={
        <PillButton variant="secondary" onClick={onClose} className="w-full">
          Cerrar
        </PillButton>
      }
      desktopFooter={null}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3.5 rounded-[18px] bg-neutral-100 p-4">
          <ServiceIcon type={maintenance.type} className="size-12 bg-card shadow-sm" />
          <div>
            <p className="font-semibold text-foreground">{maintenance.type}</p>
            <span
              className={cn(
                'mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize',
                maintenance.category === 'arreglo'
                  ? 'bg-red-50 text-red-600'
                  : 'bg-card text-neutral-600',
              )}
            >
              {maintenance.category === 'arreglo' ? 'Arreglo' : 'Mantenimiento'}
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-[18px] border border-neutral-200 bg-card">
          <DetailRow label="Fecha" value={formatDate(maintenance.date)} />
          <DetailRow
            label="Kilometraje"
            value={`${formatKm(maintenance.mileage)} km`}
          />
          <DetailRow
            label="Taller / lugar"
            value={maintenance.workshop || 'No especificado'}
          />
          <DetailRow
            label="Costo"
            value={
              typeof maintenance.cost === 'number'
                ? formatCurrency(maintenance.cost)
                : 'No especificado'
            }
            last
          />
        </div>

        {maintenance.notes ? (
          <div className="rounded-[16px] bg-neutral-100 p-4">
            <p className="text-xs font-semibold text-neutral-500">Notas</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">
              {maintenance.notes}
            </p>
          </div>
        ) : null}
      </div>
    </BottomSheet>
  )
}

function DetailRow({
  label,
  value,
  last,
}: {
  label: string
  value: string
  last?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 px-4 py-3.5',
        !last && 'border-b border-neutral-200',
      )}
    >
      <span className="text-sm text-neutral-500">{label}</span>
      <span className="max-w-[62%] text-right text-sm font-semibold text-foreground">
        {value}
      </span>
    </div>
  )
}
