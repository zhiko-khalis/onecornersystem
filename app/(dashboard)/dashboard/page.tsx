import { DashboardOverview } from '@/features/dashboard'

export default function DashboardPage() {
  return <DashboardOverview />
}

export function generateMetadata() {
  return { title: "Today's Dashboard — One Corner" }
}
