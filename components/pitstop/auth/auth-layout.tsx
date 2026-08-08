'use client'

import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

/**
 * Mobile: banner arriba y tarjeta redondeada que lo pisa.
 * Desktop: split — banner a la izquierda, formulario centrado a la derecha.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-900 lg:flex-row lg:bg-background">
      <div className="relative h-[30dvh] min-h-[200px] w-full shrink-0 overflow-hidden lg:sticky lg:top-0 lg:h-dvh lg:w-1/2">
        <Image
          src="/auth-banner.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-neutral-900/15 to-neutral-900/10" />
        <div className="absolute inset-x-0 bottom-0 hidden p-12 lg:block">
          <p className="font-display text-[32px] font-bold leading-[1.15] tracking-[-0.03em] text-white text-balance">
            Tu garage, siempre al día.
          </p>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/75 text-pretty">
            Historial, avisos y ficha técnica de todos tus vehículos en un solo
            lugar.
          </p>
        </div>
      </div>

      <div className="safe-bottom relative z-10 -mt-7 flex flex-1 flex-col rounded-t-[32px] bg-card px-6 pb-10 pt-9 lg:mt-0 lg:justify-center lg:rounded-none lg:bg-background lg:px-10 lg:py-16">
        <div className="mx-auto w-full max-w-[400px]">{children}</div>
      </div>
    </div>
  )
}

export function AuthHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string
  subtitle: string
  onBack?: () => void
}) {
  return (
    <div className="relative">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver"
          className="absolute -top-1 left-0 grid size-9 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 active:scale-95"
        >
          <ArrowLeft className="size-5" />
        </button>
      ) : null}

      <Image
        src="/icon.png"
        alt="PitStop"
        width={312}
        height={167}
        priority
        className="mx-auto h-11 w-auto object-contain"
      />

      <h1 className="mt-6 text-center font-display text-[28px] font-bold leading-tight tracking-[-0.03em] text-foreground text-balance">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-[19rem] text-center text-[15px] leading-relaxed text-neutral-500 text-pretty">
        {subtitle}
      </p>
    </div>
  )
}

export function AuthFooterLink({
  question,
  action,
  onClick,
}: {
  question: string
  action: string
  onClick: () => void
}) {
  return (
    <p className="mt-7 text-center text-sm text-neutral-500">
      {question}{' '}
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'font-semibold text-red-600 underline-offset-4 transition-colors hover:underline',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 rounded-sm',
        )}
      >
        {action}
      </button>
    </p>
  )
}
