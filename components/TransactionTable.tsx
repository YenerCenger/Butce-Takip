'use client'

import { Transaction } from '@/types'
import { formatCurrency } from '@/lib/currency'
import { ArrowUpCircle, ArrowDownCircle, ListChecks } from 'lucide-react'

const CATEGORY_COLORS: Record<string, string> = {
  Market: 'bg-violet-500/10 text-violet-400',
  Yemek: 'bg-orange-500/10 text-orange-300',
  'Dışarıda Yemek': 'bg-orange-600/10 text-orange-400',
  Ulaşım: 'bg-blue-500/10 text-blue-400',
  Eğlence: 'bg-amber-500/10 text-amber-400',
  Fatura: 'bg-orange-500/10 text-orange-400',
  Sağlık: 'bg-pink-500/10 text-pink-400',
  Kira: 'bg-indigo-500/10 text-indigo-400',
  Maaş: 'bg-emerald-500/10 text-emerald-400',
  Yatırım: 'bg-cyan-500/10 text-cyan-400',
  Diğer: 'bg-gray-500/10 text-gray-400',
}

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

type TransactionTableProps = {
  transactions: Transaction[]
}

export default function TransactionTable({ transactions }: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 flex flex-col items-center gap-3 text-center">
        <ListChecks className="w-10 h-10 text-gray-700" />
        <p className="text-gray-500 text-sm">Henüz işlem yok. Yukarıdaki formu kullanarak ilk işleminizi ekleyin.</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-800">
        <ListChecks className="w-5 h-5 text-sky-400" />
        <h2 className="text-lg font-semibold text-white">İşlem Geçmişi</h2>
        <span className="ml-auto text-xs text-gray-500 bg-gray-800 px-2.5 py-1 rounded-full">
          {transactions.length} işlem
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Tarih</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Kategori</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Açıklama</th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Tutar</th>
              <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Tip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {transactions.map((tx) => (
              <tr
                key={tx.id}
                className="hover:bg-gray-800/40 transition-colors group"
              >
                <td className="px-6 py-4 text-gray-400 whitespace-nowrap">
                  {formatDate(tx.date)}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                      CATEGORY_COLORS[tx.category] ?? 'bg-gray-700/30 text-gray-400'
                    }`}
                  >
                    {tx.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-300 max-w-[200px] truncate">
                  {tx.description || <span className="text-gray-600 italic">—</span>}
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap font-semibold">
                  <span
                    className={
                      tx.transaction_type === 'Gelir' ? 'text-emerald-400' : 'text-rose-400'
                    }
                  >
                    {tx.transaction_type === 'Gelir' ? '+' : '-'}
                    {formatCurrency(tx.amount, tx.currency)}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {tx.transaction_type === 'Gelir' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full text-xs font-medium">
                      <ArrowUpCircle className="w-3 h-3" />
                      Gelir
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full text-xs font-medium">
                      <ArrowDownCircle className="w-3 h-3" />
                      Gider
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
