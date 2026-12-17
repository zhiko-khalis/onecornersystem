export const API_ENDPOINTS = {
  products: {
    list: (scope?: 'inventory') =>
      scope === 'inventory' ? '/api/products?scope=inventory' : '/api/products',
    create: '/api/products',
    detail: (id: string) => `/api/products/${id}`,
    update: (id: string) => `/api/products/${id}`,
    delete: (id: string) => `/api/products/${id}`,
  },
  sales: {
    list:   '/api/sales',
    create: '/api/sales',
    detail: (id: string) => `/api/sales/${id}`,
  },
  customers: {
    list:   '/api/customers',
    create: '/api/customers',
    detail: (id: string) => `/api/customers/${id}`,
    update: (id: string) => `/api/customers/${id}`,
  },
  transactions: {
    list: (from?: string, to?: string) =>
      `/api/transactions${from && to ? `?from=${from}&to=${to}` : ''}`,
  },
  expenses: {
    list:   '/api/expenses',
    create: '/api/expenses',
    delete: (id: string) => `/api/expenses/${id}`,
  },
  finance: {
    summary: (from?: string, to?: string) =>
      `/api/finance/summary${from && to ? `?from=${from}&to=${to}` : ''}`,
  },
  auth: {
    login: '/api/auth/login',
  },
  users: {
    list:   '/api/users',
    create: '/api/users',
    detail: (id: string) => `/api/users/${id}`,
    update: (id: string) => `/api/users/${id}`,
  },
  cardsSale: {
    create: '/api/cards-sale',
  },
  cardReport: {
    data: '/api/card-report',
  },
  repairSale: {
    create: '/api/repair-sale',
  },
  repairReport: {
    data: '/api/repair-report',
  },
  history: {
    data: '/api/history',
  },
  dashboard: {
    today: '/api/dashboard',
  },
  reports: {
    summary:          (from?: string, to?: string) =>
      `/api/reports/summary${from && to ? `?from=${from}&to=${to}` : ''}`,
    salesTrend:       (from?: string, to?: string) =>
      `/api/reports/sales-trend${from && to ? `?from=${from}&to=${to}` : ''}`,
    topProducts:      (from?: string, to?: string) =>
      `/api/reports/top-products${from && to ? `?from=${from}&to=${to}` : ''}`,
    productSales:     (from?: string, to?: string) =>
      `/api/reports/product-sales${from && to ? `?from=${from}&to=${to}` : ''}`,
    inventoryReport:  '/api/reports/inventory',
  },
} as const
