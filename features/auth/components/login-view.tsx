'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/shared/brand-logo'
import { authApi } from '../services/auth.api'
import { useAuthStore } from '../store/auth.store'
import type { LoginFormData } from '../types/auth.types'

const EMPTY: LoginFormData = { email: '', password: '' }

export function LoginView() {
  const router = useRouter()
  const setUser = useAuthStore((s) => s.setUser)
  const [form, setForm] = useState<LoginFormData>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSaving(true)
    try {
      const user = await authApi.login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      setUser(user)
      router.replace('/')
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Login failed'
      setError(
        raw.includes("Can't reach database server") || raw.includes('unreachable')
          ? 'Database is temporarily unreachable. Please try again.'
          : raw,
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black p-6">
      <div className="w-full max-w-md rounded-2xl border border-primary/20 bg-card p-8 shadow-lg">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size="hero" />
          <p className="mt-4 text-sm text-muted-foreground">Sign in to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </main>
  )
}
