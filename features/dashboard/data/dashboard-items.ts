import {
  Package,
  Warehouse,
  ShoppingCart,
  CreditCard,
  BarChart2,
  History,
  DollarSign,
  Receipt,
  UserCog,
  LayoutDashboard,
  ClipboardList,
  Wrench,
  FileText,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface DashboardItem {
  id: string
  title: string
  icon: LucideIcon
  colorClass: string
  route: string
}

const tile =
  'border-primary/20 hover:border-primary/55 hover:bg-primary/5'

export const dashboardItems: DashboardItem[] = [
  {
    id: 'main-dashboard',
    title: 'Dashboard',
    icon: LayoutDashboard,
    colorClass: tile,
    route: '/dashboard',
  },
  {
    id: 'pos',
    title: 'Sale of Products',
    icon: ShoppingCart,
    colorClass: tile,
    route: '/pos',
  },
  {
    id: 'cards-sale',
    title: 'Sale of Cards',
    icon: CreditCard,
    colorClass: tile,
    route: '/cards-sale',
  },
  {
    id: 'mobile-repair',
    title: 'Mobile Repair',
    icon: Wrench,
    colorClass: tile,
    route: '/mobile-repair',
  },
  {
    id: 'expenses',
    title: 'Expenses',
    icon: Receipt,
    colorClass: tile,
    route: '/expenses',
  },
  {
    id: 'reports',
    title: 'Product Report',
    icon: BarChart2,
    colorClass: tile,
    route: '/reports',
  },
  {
    id: 'card-report',
    title: 'Card Report',
    icon: BarChart2,
    colorClass: tile,
    route: '/card-report',
  },
  {
    id: 'repair-report',
    title: 'Repair Report',
    icon: FileText,
    colorClass: tile,
    route: '/repair-report',
  },
  {
    id: 'finance',
    title: 'Finance & Accounting',
    icon: DollarSign,
    colorClass: tile,
    route: '/finance',
  },
  {
    id: 'history',
    title: 'History',
    icon: History,
    colorClass: tile,
    route: '/history',
  },
  {
    id: 'inventory',
    title: 'Inventory Management',
    icon: Package,
    colorClass: tile,
    route: '/inventory',
  },
  {
    id: 'stock-overview',
    title: 'Inventory Stock',
    icon: Warehouse,
    colorClass: tile,
    route: '/inventory/stock',
  },
  {
    id: 'inventory-report',
    title: 'Inventory Report',
    icon: ClipboardList,
    colorClass: tile,
    route: '/inventory/report',
  },
  {
    id: 'users',
    title: 'Employee',
    icon: UserCog,
    colorClass: tile,
    route: '/settings/users',
  },
  {
    id: 'high-employees',
    title: 'High Employee',
    icon: UserCog,
    colorClass: tile,
    route: '/settings/high-employees',
  },
]
