import { DashboardHeader, DashboardGrid } from '@/features/dashboard'

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-black p-8">
      <div className="mx-auto max-w-7xl">
        <DashboardHeader />
        <DashboardGrid />
      </div>
    </main>
  )
}
