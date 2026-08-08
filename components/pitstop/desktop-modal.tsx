'use client'

import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export type DesktopModalProps = {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  action?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

export function DesktopModal({
  open,
  onClose,
  title,
  description,
  action,
  footer,
  children,
}: DesktopModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-8"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      <div className="relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-neutral-200 bg-card shadow-lg">
        <div className="flex shrink-0 items-start justify-between gap-6 border-b border-neutral-200 px-6 py-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-foreground text-balance">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-sm text-neutral-500 text-pretty">
                {description}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {action}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid size-9 place-items-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-95"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer ? (
          <div className="shrink-0 border-t border-neutral-200 bg-card px-6 py-4 shadow-[0_-10px_28px_rgba(10,10,10,0.06)]">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
