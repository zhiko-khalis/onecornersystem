'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '../store/auth.store'
import { canAccessPath, isPublicPath } from '../permissions'

interface AccessGateProps {
  children: React.ReactNode
}

export function AccessGate({ children }: AccessGateProps) {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const hasHydrated = useAuthStore((s) => s.hasHydrated)

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      useAuthStore.getState().setHasHydrated(true)
    })
    if (useAuthStore.persist.hasHydrated()) {
      useAuthStore.getState().setHasHydrated(true)
    }
    return unsub
  }, [])

  useEffect(() => {
    if (!hasHydrated) return

    if (!user) {
      if (!isPublicPath(pathname)) router.replace('/login')
      return
    }

    if (isPublicPath(pathname)) {
      router.replace('/')
      return
    }

    if (!canAccessPath(user.role, pathname)) {
      router.replace('/')
    }
  }, [hasHydrated, user, pathname, router])

  if (!hasHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  if (!user && !isPublicPath(pathname)) return null
  if (user && isPublicPath(pathname)) return null
  if (user && !canAccessPath(user.role, pathname)) return null

  return <>{children}</>
}
