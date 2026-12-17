import { ReceiptView } from '@/features/receipt'

interface ReceiptPageProps {
  params: Promise<{ saleId: string }>
  searchParams: Promise<{ print?: string }>
}

export default async function ReceiptPage({ params, searchParams }: ReceiptPageProps) {
  const { saleId } = await params
  const sp = await searchParams
  const autoPrint = sp.print === '1'
  return <ReceiptView saleId={saleId} autoPrint={autoPrint} />
}

export function generateMetadata() {
  return {
    title: 'Receipt — One Corner',
  }
}
