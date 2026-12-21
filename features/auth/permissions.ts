import type { UserRole } from '@/features/users/types/user.types'

/** Dashboard / feature module keys used for access control. */
export type AppModule =
  | 'main-dashboard'
  | 'pos'
  | 'cards-sale'
  | 'mobile-repair'
  | 'expenses'
  | 'reports'
  | 'card-report'
  | 'repair-report'
  | 'finance'
  | 'history'
  | 'inventory'
  | 'stock-overview'
  | 'inventory-report'
  | 'users'
  | 'high-employees'
  | 'companies'

/** Fixed Employee / High Employee access. */
export const EMPLOYEE_MODULES = [
  'pos',
  'cards-sale',
  'mobile-repair',
  'expenses',
] as const satisfies readonly AppModule[]

export type EmployeeModule = (typeof EMPLOYEE_MODULES)[number]

export const EMPLOYEE_ACCESS_LABELS: Record<EmployeeModule, string> = {
  pos: 'Sales of product',
  'cards-sale': 'Sales of card',
  'mobile-repair': 'Mobile repair',
  expenses: 'Expenses',
}

const ALL_MODULES: readonly AppModule[] = [
  'main-dashboard',
  'pos',
  'cards-sale',
  'mobile-repair',
  'expenses',
  'reports',
  'card-report',
  'repair-report',
  'finance',
  'history',
  'inventory',
  'stock-overview',
  'inventory-report',
  'users',
  'high-employees',
  'companies',
] as const

export const ROLE_MODULES: Record<UserRole, readonly AppModule[]> = {
  ADMIN: ALL_MODULES,
  EMPLOYEE: [...EMPLOYEE_MODULES],
  HIGH_EMPLOYEE: [...EMPLOYEE_MODULES],
}

export function roleHasModule(role: UserRole, moduleId: string): boolean {
  return ROLE_MODULES[role].includes(moduleId as AppModule)
}

/** Route prefixes each module owns (first match wins). */
const MODULE_ROUTES: { module: AppModule; prefixes: string[] }[] = [
  { module: 'pos', prefixes: ['/pos', '/receipt'] },
  { module: 'cards-sale', prefixes: ['/cards-sale'] },
  { module: 'mobile-repair', prefixes: ['/mobile-repair'] },
  { module: 'expenses', prefixes: ['/expenses'] },
  { module: 'reports', prefixes: ['/reports'] },
  { module: 'card-report', prefixes: ['/card-report'] },
  { module: 'repair-report', prefixes: ['/repair-report'] },
  { module: 'finance', prefixes: ['/finance'] },
  { module: 'history', prefixes: ['/history'] },
  { module: 'inventory', prefixes: ['/inventory'] },
  { module: 'stock-overview', prefixes: ['/inventory/stock'] },
  { module: 'inventory-report', prefixes: ['/inventory/report'] },
  { module: 'users', prefixes: ['/settings/users'] },
  { module: 'high-employees', prefixes: ['/settings/high-employees'] },
  { module: 'companies', prefixes: ['/companies'] },
  { module: 'main-dashboard', prefixes: ['/dashboard'] },
]

const PUBLIC_PATHS = ['/login']

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/** Home always allowed when logged in (tiles are filtered separately). */
export function canAccessPath(role: UserRole, pathname: string): boolean {
  if (pathname === '/' || pathname === '') return true
  if (isPublicPath(pathname)) return true

  const ordered = [...MODULE_ROUTES].sort(
    (a, b) =>
      Math.max(...b.prefixes.map((p) => p.length)) -
      Math.max(...a.prefixes.map((p) => p.length)),
  )

  for (const { module, prefixes } of ordered) {
    if (prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      return roleHasModule(role, module)
    }
  }

  return role === 'ADMIN'
}
