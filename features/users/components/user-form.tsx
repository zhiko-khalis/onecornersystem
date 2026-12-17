'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EMPLOYEE_ACCESS_LABELS, EMPLOYEE_MODULES } from '@/features/auth'
import type { AppUser, UserFormData, UserFormErrors, UserRole } from '../types/user.types'

export type UserFormMode = 'employee' | 'high-employee'

interface UserFormProps {
  user: AppUser | null
  isSaving: boolean
  mode: UserFormMode
  onSave: (data: UserFormData) => void
  onClose: () => void
}

function defaultRole(mode: UserFormMode): UserRole {
  return mode === 'high-employee' ? 'HIGH_EMPLOYEE' : 'EMPLOYEE'
}

function validate(d: UserFormData, isEdit: boolean): UserFormErrors {
  const e: UserFormErrors = {}
  if (!d.name.trim()) e.name = 'Name is required'
  if (!d.email.trim()) e.email = 'Email is required'
  if (!isEdit && d.password.length < 6) e.password = 'Password must be at least 6 characters'
  if (isEdit && d.password && d.password.length < 6) {
    e.password = 'Password must be at least 6 characters'
  }
  return e
}

export function UserForm({ user, isSaving, mode, onSave, onClose }: UserFormProps) {
  const [form, setForm] = useState<UserFormData>({
    name: '',
    email: '',
    password: '',
    role: defaultRole(mode),
  })
  const [errors, setErrors] = useState<UserFormErrors>({})
  const lockedRole = mode === 'high-employee'
  const entityLabel = mode === 'high-employee' ? 'High Employee' : 'Employee'

  useEffect(() => {
    setForm(
      user
        ? { name: user.name, email: user.email, password: '', role: user.role }
        : { name: '', email: '', password: '', role: defaultRole(mode) },
    )
    setErrors({})
  }, [user, mode])

  function set<K extends keyof UserFormData>(key: K, val: UserFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: val }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const payload: UserFormData = lockedRole
      ? { ...form, role: 'HIGH_EMPLOYEE' }
      : form
    const errs = validate(payload, !!user)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSave(payload)
  }

  const showAccess =
    form.role === 'EMPLOYEE' || form.role === 'HIGH_EMPLOYEE' || lockedRole

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Full Name *</Label>
        <Input
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="John Doe"
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>Email *</Label>
        <Input
          type="email"
          value={form.email}
          onChange={(e) => set('email', e.target.value)}
          placeholder="john@example.com"
          disabled={!!user}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        {user && (
          <p className="text-xs text-muted-foreground">Email cannot be changed after creation</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label>{user ? 'New Password' : 'Password *'}</Label>
        <Input
          type="password"
          value={form.password}
          onChange={(e) => set('password', e.target.value)}
          placeholder={user ? 'Leave blank to keep current' : 'Min. 6 characters'}
          autoComplete="new-password"
        />
        {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
      </div>

      {!lockedRole ? (
        <div className="space-y-1.5">
          <Label>Role *</Label>
          <Select value={form.role} onValueChange={(v) => set('role', v as UserRole)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADMIN">Admin — full access</SelectItem>
              <SelectItem value="EMPLOYEE">Employee — limited access</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground">
          Role: <span className="font-medium text-primary">High Employee</span>
        </div>
      )}

      {showAccess && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <p className="mb-2 text-xs font-medium text-primary">{entityLabel} access</p>
          <ul className="space-y-1">
            {EMPLOYEE_MODULES.map((mod) => (
              <li key={mod} className="text-xs text-muted-foreground">
                • {EMPLOYEE_ACCESS_LABELS[mod]}
              </li>
            ))}
          </ul>
          {lockedRole && (
            <p className="mt-2 text-xs text-muted-foreground">
              Uses High Employee selling prices on product sales.
            </p>
          )}
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={isSaving}>
          {isSaving ? 'Saving…' : user ? `Update ${entityLabel}` : `Add ${entityLabel}`}
        </Button>
      </div>
    </form>
  )
}
