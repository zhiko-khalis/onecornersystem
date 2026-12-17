import { ExpensesView } from '@/features/expenses'

export default function ExpensesPage() {
  return <ExpensesView />
}

export function generateMetadata() {
  return { title: 'Expenses — One Corner' }
}
