import Image from 'next/image'
import { BRAND } from '@/constants/brand'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  /** Visual size preset */
  size?: 'sm' | 'md' | 'lg' | 'hero'
  className?: string
}

/** Transparent logo is ~4.5:1 — size by height so icon + wordmark stay on one baseline. */
const SIZE_MAP = {
  sm: { width: 320, height: 72, className: 'h-12 w-auto' },
  md: { width: 450, height: 100, className: 'h-16 w-auto' },
  lg: { width: 580, height: 130, className: 'h-20 w-auto sm:h-24' },
  hero: { width: 720, height: 160, className: 'h-24 w-auto sm:h-28' },
} as const

export function BrandLogo({ size = 'md', className }: BrandLogoProps) {
  const dims = SIZE_MAP[size]

  return (
    <div className={cn('inline-flex items-center', className)}>
      <Image
        src={BRAND.logoSrc}
        alt={BRAND.name}
        width={dims.width}
        height={dims.height}
        className={cn('object-contain object-left', dims.className)}
        priority={size === 'hero' || size === 'lg'}
      />
    </div>
  )
}
