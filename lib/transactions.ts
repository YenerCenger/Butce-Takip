import { getSupabaseClient } from '@/lib/supabase'
import { convertFromEur, convertToBase } from '@/lib/currency'
import { CurrencyBreakdown, DashboardSummary, NewTransaction, Transaction } from '@/types'

export async function getTransactions(): Promise<Transaction[]> {
  const supabase = getSupabaseClient()

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('İşlemler alınamadı:', error.message)
    return []
  }

  return data as Transaction[]
}

export async function addTransaction(
  transaction: NewTransaction
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient()

  const { error } = await supabase.from('transactions').insert([transaction])

  if (error) {
    console.error('İşlem eklenemedi:', error.message)
    return { success: false, error: error.message }
  }

  return { success: true }
}

function accumulateByCurrency(transactions: Transaction[]): CurrencyBreakdown[] {
  const map = new Map<string, { income: number; expense: number }>()
  for (const tx of transactions) {
    const c = tx.currency || 'EUR'
    if (!map.has(c)) map.set(c, { income: 0, expense: 0 })
    const m = map.get(c)!
    if (tx.transaction_type === 'Gelir') m.income += Number(tx.amount)
    else m.expense += Number(tx.amount)
  }
  return Array.from(map.entries())
    .map(([currency, v]) => ({
      currency,
      income: v.income,
      expense: v.expense,
      net: v.income - v.expense,
    }))
    .sort((a, b) => a.currency.localeCompare(b.currency))
}

export function getDashboardSummary(
  transactions: Transaction[],
  rates: Record<string, number>
): DashboardSummary {
  let totalIncomeEur = 0
  let totalExpenseEur = 0

  for (const tx of transactions) {
    const amountInEur = convertToBase(tx.amount, tx.currency, rates)
    if (tx.transaction_type === 'Gelir') totalIncomeEur += amountInEur
    else totalExpenseEur += amountInEur
  }

  const netEur = totalIncomeEur - totalExpenseEur

  const tryRates = { ...rates, EUR: 1 }
  return {
    eur: {
      totalIncome: totalIncomeEur,
      totalExpense: totalExpenseEur,
      net: netEur,
    },
    try: {
      totalIncome: convertFromEur(totalIncomeEur, 'TRY', tryRates),
      totalExpense: convertFromEur(totalExpenseEur, 'TRY', tryRates),
      net: convertFromEur(netEur, 'TRY', tryRates),
    },
    byCurrency: accumulateByCurrency(transactions),
  }
}
