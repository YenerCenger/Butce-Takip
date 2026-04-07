import { getTransactions, getDashboardSummary } from '@/lib/transactions'
import { getExchangeRates } from '@/lib/currency'
import Dashboard from '@/components/Dashboard'
import TransactionFormWrapper from '@/components/TransactionFormWrapper'
import TransactionTable from '@/components/TransactionTable'
import { LayoutDashboard, AlertTriangle } from 'lucide-react'

export const dynamic = 'force-dynamic'

async function fetchPageData() {
  try {
    const [transactions, ratesData] = await Promise.all([
      getTransactions(),
      getExchangeRates('EUR'),
    ])
    const summary = getDashboardSummary(transactions, ratesData.rates)
    return { transactions, ratesData, summary, error: null }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bilinmeyen hata'
    return { transactions: [], ratesData: null, summary: null, error: message }
  }
}

export default async function Home() {
  const { transactions, ratesData, summary, error } = await fetchPageData()

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-3">
          <div className="p-1.5 bg-sky-500/10 rounded-lg">
            <LayoutDashboard className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight">Bütçe Takip</h1>
            <p className="text-gray-500 text-xs">Harcama ve gelir yönetimi</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* Supabase yapılandırma uyarısı */}
        {error && (
          <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-amber-400 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">Yapılandırma Hatası</p>
              <p className="text-amber-400/80">{error}</p>
            </div>
          </div>
        )}

        {/* Dashboard Kartları */}
        {summary && ratesData && (
          <Dashboard summary={summary} rateDate={ratesData.date} />
        )}

        {/* Form + Tablo */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <TransactionFormWrapper />
          </div>
          <div className="lg:col-span-2">
            <TransactionTable transactions={transactions} />
          </div>
        </div>
      </main>
    </div>
  )
}
