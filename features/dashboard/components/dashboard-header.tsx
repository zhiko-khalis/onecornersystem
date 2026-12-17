'use client'

import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/shared/brand-logo'
import { useAuthStore } from '@/features/auth'
import { ROLE_PERMISSIONS } from '@/features/users/types/user.types'

export function DashboardHeader() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const roleLabel = user ? ROLE_PERMISSIONS[user.role].label : '—'

  function handleLogout() {
    logout()
    router.replace('/login')
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between gap-4">
        <BrandLogo size="lg" />
        {user && (
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {user ? `${user.name} · ${roleLabel}` : `Role: ${roleLabel}`}
      </p>
    </div>
  )
}
