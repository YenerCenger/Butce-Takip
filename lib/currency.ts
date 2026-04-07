import { ExchangeRates } from '@/types'

const FRANKFURTER_BASE = 'https://api.frankfurter.app'

export async function getExchangeRates(baseCurrency = 'EUR'): Promise<ExchangeRates> {
  try {
    const res = await fetch(`${FRANKFURTER_BASE}/latest?base=${baseCurrency}`, {
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      throw new Error(`Döviz kuru alınamadı: ${res.statusText}`)
    }

    const data = await res.json()

    return {
      base: data.base,
      rates: { ...data.rates, [baseCurrency]: 1 },
      date: data.date,
    }
  } catch (error) {
    console.error('Döviz kuru hatası:', error)
    return {
      base: baseCurrency,
      rates: { EUR: 1, TRY: 37, USD: 1.08, RON: 4.97 },
      date: new Date().toISOString().split('T')[0],
    }
  }
}

export function convertToBase(
  amount: number,
  fromCurrency: string,
  rates: Record<string, number>
): number {
  const rate = rates[fromCurrency]
  if (!rate || rate === 0) return amount
  return amount / rate
}

/** Frankfurter base EUR: rates[TRY] = 1 EUR kaç TRY. EUR tutarını başka para birimine çevirir. */
export function convertFromEur(
  amountEur: number,
  toCurrency: string,
  rates: Record<string, number>
): number {
  if (toCurrency === 'EUR') return amountEur
  const rate = rates[toCurrency]
  if (!rate || rate === 0) return amountEur
  return amountEur * rate
}

export function formatCurrency(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
