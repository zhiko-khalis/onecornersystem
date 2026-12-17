import { InventoryReportView } from '@/features/inventory/components/inventory-report-view'

export default function InventoryReportPage() {
  return <InventoryReportView />
}

export function generateMetadata() {
  return { title: 'Inventory Report — One Corner' }
}
