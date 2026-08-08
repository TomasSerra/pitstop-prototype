'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SERVICE_OPTIONS } from '@/lib/pitstop/services'
import { ServiceIcon } from './service-icon'

export function ServiceSelector({
  value,
  onChange,
  error,
  disabledValues = [],
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  disabledValues?: string[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="service-options"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'flex min-h-14 w-full items-center gap-3 rounded-[14px] border bg-card px-3 text-left outline-none transition-all focus-visible:border-red-600 focus-visible:ring-4 focus-visible:ring-red-600/10',
          error ? 'border-red-600' : 'border-neutral-200',
        )}
      >
        <ServiceIcon type={value} className="size-10 bg-neutral-50" imageClassName="size-8" />
        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-foreground">
          {value}
        </span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-neutral-400 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <div
          id="service-options"
          role="listbox"
          aria-label="Servicios disponibles"
          className="mt-2 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto rounded-[16px] border border-neutral-200 bg-neutral-50 p-2"
        >
          {SERVICE_OPTIONS.map((service) => {
            const active = value === service.name
            const disabled = disabledValues.some(
              (item) =>
                item.toLocaleLowerCase('es-AR') ===
                service.name.toLocaleLowerCase('es-AR'),
            )
            return (
              <button
                key={service.name}
                type="button"
                role="option"
                aria-selected={active}
                disabled={disabled}
                onClick={() => {
                  onChange(service.name)
                  setOpen(false)
                }}
                className={cn(
                  'flex min-h-14 items-center gap-2 rounded-[12px] border p-2 text-left transition-colors',
                  active
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : disabled
                      ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 opacity-70'
                      : 'border-neutral-200 bg-card text-neutral-700 hover:border-neutral-400',
                )}
              >
                <ServiceIcon
                  type={service.name}
                  className="size-9 rounded-[10px] bg-white"
                  imageClassName="size-7"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold leading-tight">
                    {service.name}
                  </span>
                  {disabled ? (
                    <span className="mt-0.5 block text-[10px] font-medium">
                      Ya creada
                    </span>
                  ) : null}
                </span>
              </button>
            )
          })}
        </div>
      ) : null}

      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  )
}
