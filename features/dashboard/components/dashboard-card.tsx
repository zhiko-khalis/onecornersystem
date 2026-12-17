import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DashboardCardProps {
  title: string
  icon: LucideIcon
  colorClass: string
  route: string
}

export function DashboardCard({ title, icon: Icon, colorClass, route }: DashboardCardProps) {
  return (
    <Link href={route} className="block">
      <div
        className={cn(
          'group relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border p-5',
          'bg-card text-foreground transition-all duration-300',
          'hover:-translate-y-0.5 iconic-gold-glow',
          colorClass,
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary transition-colors group-hover:border-primary/60 group-hover:bg-primary/20">
          <Icon size={26} strokeWidth={1.5} className="shrink-0" />
        </div>
        <span className="text-center text-sm font-semibold leading-tight text-foreground/90 group-hover:text-primary">
          {title}
        </span>
      </div>
    </Link>
  )
}
