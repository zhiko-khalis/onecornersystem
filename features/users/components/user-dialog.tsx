'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { UserForm, type UserFormMode } from './user-form'
import type { AppUser, UserFormData } from '../types/user.types'

interface UserDialogProps {
  open: boolean
  user: AppUser | null
  isSaving: boolean
  mode: UserFormMode
  onClose: () => void
  onSave: (data: UserFormData) => void
}

export function UserDialog({ open, user, isSaving, mode, onClose, onSave }: UserDialogProps) {
  const entity = mode === 'high-employee' ? 'High Employee' : 'Employee'
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{user ? `Edit ${entity}` : `Add ${entity}`}</DialogTitle>
        </DialogHeader>
        <UserForm
          user={user}
          isSaving={isSaving}
          mode={mode}
          onSave={onSave}
          onClose={onClose}
        />
      </DialogContent>
    </Dialog>
  )
}
