import { StoreProvider } from '@/components/pitstop/store'
import { AppShell } from '@/components/pitstop/app-shell'
import { AuthProvider } from '@/components/pitstop/auth/auth-store'
import { AuthGate } from '@/components/pitstop/auth/auth-gate'

export default function Page() {
  return (
    <AuthProvider>
      <AuthGate>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </AuthGate>
    </AuthProvider>
  )
}
