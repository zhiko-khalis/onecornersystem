import { apiClient } from '@/services/api/api.client'
import { API_ENDPOINTS } from '@/constants/api-endpoints'
import type {
  Transaction,
  Sale,
  Expense,
  FinanceSummary,
  ExpenseFormData,
} from '../types/finance.types'

// ── DTOs ──────────────────────────────────────────────────────────────────────
// Prisma dates are serialised as ISO strings over JSON; we restore them to Date.

interface TransactionDto {
  id:          string
  type:        'SALE' | 'EXPENSE'
  amount:      number
  description: string | null
  createdAt:   string
}

interface SaleItemDto {
  id:        string
  productId: string
  quantity:  number
  price:     number
  cost:      number
  product:   { name: string; sku: string }
}

interface SaleDto {
  id:            string
  subtotal:      number
  total:         number
  cogs:          number
  grossProfit:   number
  saleType?:     'POS' | 'CARD' | 'REPAIR'
  paymentMethod: 'CASH' | 'CARD'
  createdAt:     string
  items:         SaleItemDto[]
}

interface ExpenseDto {
  id:        string
  title:     string
  amount:    number
  category:  string
  createdAt: string
  updatedAt: string
}

// ── Parsers ───────────────────────────────────────────────────────────────────

function parseTransaction(dto: TransactionDto): Transaction {
  return {
    id:          dto.id,
    type:        dto.type === 'SALE' ? 'sale' : 'expense',
    amount:      dto.amount,
    description: dto.description ?? '',
    createdAt:   new Date(dto.createdAt),
  }
}

function parseSale(dto: SaleDto): Sale {
  return {
    id: dto.id,
    items: (dto.items ?? []).map((item) => ({
      productId:   item.productId,
      productName: item.product.name,
      quantity:    item.quantity,
      price:       item.price,
      cost:        item.cost,
    })),
    subtotal:      dto.subtotal,
    total:         dto.total,
    cogs:          dto.cogs,
    grossProfit:   dto.grossProfit,
    paymentMethod: dto.paymentMethod.toLowerCase() as 'cash' | 'card',
    createdAt:     new Date(dto.createdAt),
  }
}

function parseExpense(dto: ExpenseDto): Expense {
  return {
    id:        dto.id,
    title:     dto.title,
    amount:    dto.amount,
    category:  dto.category,
    createdAt: new Date(dto.createdAt),
  }
}

// ── API ───────────────────────────────────────────────────────────────────────

export const financeApi = {
  getSummary: async (from?: string, to?: string): Promise<FinanceSummary> => {
    const res = await apiClient.get<FinanceSummary>(API_ENDPOINTS.finance.summary(from, to))
    return res.data
  },

  getTransactions: async (from?: string, to?: string): Promise<Transaction[]> => {
    const res = await apiClient.get<TransactionDto[]>(API_ENDPOINTS.transactions.list(from, to))
    return res.data.map(parseTransaction)
  },

  getSales: async (): Promise<Sale[]> => {
    const res = await apiClient.get<SaleDto[]>(API_ENDPOINTS.sales.list)
    return res.data.map(parseSale)
  },

  getExpenses: async (): Promise<Expense[]> => {
    const res = await apiClient.get<ExpenseDto[]>(API_ENDPOINTS.expenses.list)
    return res.data.map(parseExpense)
  },

  createExpense: async (data: ExpenseFormData): Promise<Expense> => {
    const res = await apiClient.post<ExpenseDto>(API_ENDPOINTS.expenses.create, data)
    return parseExpense(res.data)
  },
}
