/** Supabase `transactions` tablosu ile aynı sütun adları (İngilizce) */
export type Transaction = {
  id: string
  date: string
  category: string
  description: string
  currency: string
  amount: number
  transaction_type: 'Gelir' | 'Gider'
  created_at: string
}

export type NewTransaction = Omit<Transaction, 'id' | 'created_at'>

export type ExchangeRates = {
  base: string
  rates: Record<string, number>
  date: string
}

/** Aynı para biriminde toplanmış gelir / gider / net (kur çevirisi yok) */
export type CurrencyBreakdown = {
  currency: string
  income: number
  expense: number
  net: number
}

/** Dashboard: EUR + TRY (kurla) + para birimine göre ham özet */
export type DashboardSummary = {
  eur: { totalIncome: number; totalExpense: number; net: number }
  try: { totalIncome: number; totalExpense: number; net: number }
  byCurrency: CurrencyBreakdown[]
}
