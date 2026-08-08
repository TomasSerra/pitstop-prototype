'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { DesktopModal } from './desktop-modal'

export function BottomSheet({
  open,
  onClose,
  title,
  description,
  action,
  footer,
  desktopFooter,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  action?: ReactNode
  footer?: ReactNode
  desktopFooter?: ReactNode
  children: ReactNode
}) {
  const isDesktop = useDesktopModal()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  if (isDesktop) {
    return (
      <DesktopModal
        open
        onClose={onClose}
        title={title}
        description={description}
        action={action}
        footer={desktopFooter === undefined ? footer : desktopFooter}
      >
        {children}
      </DesktopModal>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        aria-label="Cerrar"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />
      <div className="animate-sheet-up relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-card shadow-lg sm:max-w-md sm:rounded-[24px]">
        <div className="flex shrink-0 flex-col items-center pt-3">
          <div className="h-1.5 w-10 rounded-full bg-neutral-200" aria-hidden />
        </div>
        <div className="flex items-start justify-between gap-4 px-5 pt-3 pb-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-foreground text-balance">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-sm text-neutral-500 text-pretty">{description}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {action}
            <button
              onClick={onClose}
              aria-label="Cerrar"
              className="grid size-9 place-items-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-200 active:scale-95"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-6">
          {children}
        </div>
        {footer ? (
          <div className="safe-bottom shrink-0 border-t border-neutral-200 bg-card px-5 pt-3 pb-3 shadow-[0_-10px_28px_rgba(10,10,10,0.06)]">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function useDesktopModal() {
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const update = () => setIsDesktop(mediaQuery.matches)

    update()
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  return isDesktop
}
