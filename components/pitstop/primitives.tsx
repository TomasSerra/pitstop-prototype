'use client'

import { cn } from '@/lib/utils'
import type { UrgencyStatus } from '@/lib/pitstop/types'
import { STATUS_LABEL } from '@/lib/pitstop/helpers'
import { CheckCircle2, AlertTriangle, AlertCircle, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function StatusChip({
  status,
  className,
}: {
  status: UrgencyStatus
  className?: string
}) {
  const map: Record<
    UrgencyStatus,
    { icon: LucideIcon; classes: string }
  > = {
    'al-dia': { icon: CheckCircle2, classes: 'bg-neutral-100 text-neutral-700' },
    proximo: { icon: AlertTriangle, classes: 'bg-warning/12 text-warning-foreground' },
    vencido: { icon: AlertCircle, classes: 'bg-red-50 text-red-600' },
  }
  const { icon: Icon, classes } = map[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
        status === 'proximo' && 'bg-[#fef3e2] text-[#b45309]',
        status === 'al-dia' && 'bg-[#eafaf0] text-[#15803d]',
        status === 'vencido' && 'bg-red-50 text-red-600',
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={2.25} />
      {STATUS_LABEL[status]}
    </span>
  )
}

export function SectionHeader({
  title,
  action,
  className,
}: {
  title: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-center justify-between px-1', className)}>
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
        {title}
      </h2>
      {action}
    </div>
  )
}

export function Odometer({
  value,
  unit = 'km',
  className,
}: {
  value: number
  unit?: string
  className?: string
}) {
  return (
    <div className={cn('flex items-baseline gap-1.5', className)}>
      <span className="font-mono text-4xl font-bold tabular-nums leading-none tracking-tight text-foreground">
        {new Intl.NumberFormat('es-AR').format(value)}
      </span>
      <span className="text-sm font-medium text-neutral-500">{unit}</span>
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  icon: LucideIcon
  title: string
  subtitle: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-neutral-200 bg-card px-6 py-12 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-neutral-100">
        <Icon className="size-7 text-neutral-400" strokeWidth={1.75} />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-foreground text-balance">
        {title}
      </h3>
      <p className="mt-1 max-w-xs text-sm text-neutral-500 text-pretty">{subtitle}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex shrink-0 items-center rounded-full border px-3.5 py-2 text-sm font-medium transition-all active:scale-[0.97]',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-neutral-200 bg-card text-neutral-700 hover:border-neutral-400',
      )}
    >
      {children}
    </button>
  )
}

export function PillButton({
  children,
  onClick,
  variant = 'primary',
  type = 'button',
  form,
  className,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  type?: 'button' | 'submit'
  form?: string
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-all active:scale-[0.98] disabled:opacity-50',
        variant === 'primary' &&
          'bg-primary text-primary-foreground shadow-sm hover:bg-red-700',
        variant === 'secondary' &&
          'border border-neutral-200 bg-card text-foreground hover:bg-neutral-100',
        variant === 'ghost' && 'text-foreground hover:bg-neutral-100',
        variant === 'destructive' &&
          'border border-red-600/30 bg-card text-red-600 hover:bg-red-50',
        className,
      )}
    >
      {children}
    </button>
  )
}
