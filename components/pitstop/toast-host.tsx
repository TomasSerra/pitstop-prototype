'use client'

import { CheckCircle2 } from 'lucide-react'
import { useStore } from './store'

export function ToastHost() {
  const { toasts } = useStore()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="animate-slide-in pointer-events-auto flex items-center gap-2.5 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg"
        >
          <CheckCircle2 className="size-4 text-green-400" />
          {t.message}
        </div>
      ))}
    </div>
  )
}
