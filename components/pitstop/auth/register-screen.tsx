'use client'

import { useState, type FormEvent } from 'react'
import { Mail, User } from 'lucide-react'
import { AuthHeader, AuthFooterLink } from './auth-layout'
import { AuthField, AuthSubmit, PasswordField } from './auth-fields'
import { isEmail, useAuth } from './auth-store'

const MIN_PASSWORD = 6

export function RegisterScreen() {
  const { signUp, goTo } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{
    name?: string
    email?: string
    password?: string
    confirm?: string
  }>({})
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (name.trim().length < 2) nextErrors.name = 'Ingresá tu nombre'
    if (!isEmail(email)) nextErrors.email = 'Ingresá un email válido'
    if (password.length < MIN_PASSWORD)
      nextErrors.password = `Usá al menos ${MIN_PASSWORD} caracteres`
    if (confirm !== password) nextErrors.confirm = 'Las contraseñas no coinciden'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setPending(true)
    await signUp(name, email, password)
  }

  return (
    <>
      <AuthHeader
        title="Creá tu cuenta"
        subtitle="Empezá a llevar el mantenimiento de tus vehículos al día"
        onBack={() => goTo('login')}
      />

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-3.5">
        <AuthField
          label="Nombre y apellido"
          icon={User}
          autoComplete="name"
          placeholder="Nombre y apellido"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
        />

        <AuthField
          label="Email"
          icon={Mail}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          autoComplete="new-password"
          placeholder="Contraseña"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <PasswordField
          label="Repetir contraseña"
          autoComplete="new-password"
          placeholder="Repetir contraseña"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={errors.confirm}
        />

        <div className="pt-3">
          <AuthSubmit pending={pending} pendingLabel="Creando cuenta…">
            Crear cuenta
          </AuthSubmit>
        </div>
      </form>

      <AuthFooterLink
        question="¿Ya tenés cuenta?"
        action="Iniciá sesión"
        onClick={() => goTo('login')}
      />
    </>
  )
}
