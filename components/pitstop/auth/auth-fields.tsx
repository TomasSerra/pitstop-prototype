'use client'

import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Check, Eye, EyeOff, Loader2, Lock, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { inputBase } from '../form'
import { PillButton } from '../primitives'

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  icon: LucideIcon
  error?: string
  trailing?: ReactNode
}

/** Label visible en desktop; en mobile el ícono y el placeholder alcanzan. */
export function AuthField({
  label,
  icon: Icon,
  error,
  trailing,
  className,
  id,
  ...props
}: AuthFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 hidden text-sm font-medium text-neutral-700 lg:block"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-neutral-400"
          strokeWidth={1.9}
        />
        <input
          id={inputId}
          aria-label={label}
          aria-invalid={error ? true : undefined}
          className={cn(
            inputBase,
            'h-[52px] pl-11',
            trailing && 'pr-12',
            error && 'border-red-600 focus:border-red-600',
            className,
          )}
          {...props}
        />
        {trailing}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  )
}

export function PasswordField({
  label = 'Contraseña',
  ...props
}: Omit<AuthFieldProps, 'icon' | 'trailing' | 'type' | 'label'> & {
  label?: string
}) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthField
      {...props}
      label={label}
      icon={Lock}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      }
    />
  )
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className="group inline-flex items-center gap-2.5 rounded-sm text-sm text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
    >
      <span
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-[7px] border transition-colors',
          checked
            ? 'border-red-600 bg-red-600 text-white'
            : 'border-neutral-200 bg-card group-hover:border-neutral-400',
        )}
      >
        {checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
      </span>
      {label}
    </button>
  )
}

export function AuthSubmit({
  pending,
  children,
  pendingLabel,
}: {
  pending: boolean
  children: ReactNode
  pendingLabel: string
}) {
  return (
    <PillButton type="submit" disabled={pending} className="h-[52px] w-full">
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </PillButton>
  )
}
