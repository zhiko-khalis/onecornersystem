'use client'

import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Company } from '../types/companies.types'

interface CompanyDeleteDialogProps {
  open: boolean
  company: Company | null
  isDeleting: boolean
  onClose: () => void
  onConfirm: () => void
}

export function CompanyDeleteDialog({
  open,
  company,
  isDeleting,
  onClose,
  onConfirm,
}: CompanyDeleteDialogProps) {
  const blocked = Boolean(company?.hasFinancialHistory)

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <DialogTitle>{blocked ? 'Cannot Delete Company' : 'Delete Company'}</DialogTitle>
              <DialogDescription className="mt-1">
                {blocked
                  ? 'Financial history must be preserved.'
                  : 'This action cannot be undone.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {blocked
            ? `${company?.name} has purchases or payments. Cancelled records still count as history, so the company cannot be deleted.`
            : `Delete ${company?.name}? This is only allowed because it has no purchase or payment history.`}
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Close
          </Button>
          {!blocked && (
            <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Company
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
