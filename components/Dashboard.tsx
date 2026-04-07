import { CurrencyBreakdown, DashboardSummary } from '@/types'
import { formatCurrency } from '@/lib/currency'
import { TrendingUp, TrendingDown, Wallet, RefreshCw, Coins } from 'lucide-react'

type DashboardProps = {
  summary: DashboardSummary
  rateDate: string
}

type CardProps = {
  title: string
  eurAmount: number
  tryAmount: number
  icon: React.ReactNode
  colorClass: string
  borderClass: string
  textClass: string
}

function SummaryCard({
  title,
  eurAmount,
  tryAmount,
  icon,
  colorClass,
  borderClass,
  textClass,
}: CardProps) {
  return (
    <div className={`bg-gray-900 border ${borderClass} rounded-2xl p-5 flex flex-col gap-2`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-400">{title}</span>
        <div className={`p-2 rounded-lg ${colorClass}`}>{icon}</div>
      </div>
      <p className={`text-2xl font-bold tabular-nums ${textClass}`}>
        {formatCurrency(eurAmount, 'EUR')}
      </p>
      <p className="text-sm text-gray-500 tabular-nums">
        ≈ {formatCurrency(tryAmount, 'TRY')}
      </p>
    </div>
  )
}

function ByCurrencyTable({ rows }: { rows: CurrencyBreakdown[] }) {
  if (rows.length === 0) return null

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden mt-6">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-800">
        <Coins className="w-5 h-5 text-amber-400/90" />
        <h3 className="text-sm font-semibold text-white">Para birimine göre (ham tutarlar)</h3>
        <span className="text-xs text-gray-500 ml-1">Her satır kendi para biriminde toplanır</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-left text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-5 py-3 font-medium">Para birimi</th>
              <th className="px-5 py-3 font-medium text-right">Gelir</th>
              <th className="px-5 py-3 font-medium text-right">Gider</th>
              <th className="px-5 py-3 font-medium text-right">Net</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {rows.map((row) => (
              <tr key={row.currency} className="hover:bg-gray-800/30">
                <td className="px-5 py-3 font-medium text-gray-300">{row.currency}</td>
                <td className="px-5 py-3 text-right text-emerald-400 tabular-nums">
                  {formatCurrency(row.income, row.currency)}
                </td>
                <td className="px-5 py-3 text-right text-rose-400 tabular-nums">
                  {formatCurrency(row.expense, row.currency)}
                </td>
                <td
                  className={`px-5 py-3 text-right font-medium tabular-nums ${
                    row.net >= 0 ? 'text-sky-400' : 'text-rose-400'
                  }`}
                >
                  {formatCurrency(row.net, row.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function Dashboard({ summary, rateDate }: DashboardProps) {
  const { eur, try: tryTotals } = summary

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-white">Genel Bakış</h2>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <RefreshCw className="w-3 h-3 shrink-0" />
          <span>Kur tarihi: {rateDate}</span>
          <span className="text-gray-600">·</span>
          <span>Toplamlar EUR + güncel kurla TRY</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Toplam Gelir"
          eurAmount={eur.totalIncome}
          tryAmount={tryTotals.totalIncome}
          icon={<TrendingUp className="w-4 h-4 text-emerald-400" />}
          colorClass="bg-emerald-500/10"
          borderClass="border-gray-800"
          textClass="text-emerald-400"
        />
        <SummaryCard
          title="Toplam Gider"
          eurAmount={eur.totalExpense}
          tryAmount={tryTotals.totalExpense}
          icon={<TrendingDown className="w-4 h-4 text-rose-400" />}
          colorClass="bg-rose-500/10"
          borderClass="border-gray-800"
          textClass="text-rose-400"
        />
        <SummaryCard
          title="Net Durum"
          eurAmount={eur.net}
          tryAmount={tryTotals.net}
          icon={<Wallet className="w-4 h-4 text-sky-400" />}
          colorClass="bg-sky-500/10"
          borderClass={eur.net >= 0 ? 'border-sky-800/50' : 'border-rose-800/50'}
          textClass={eur.net >= 0 ? 'text-sky-400' : 'text-rose-400'}
        />
      </div>

      <ByCurrencyTable rows={summary.byCurrency} />
    </div>
  )
}
