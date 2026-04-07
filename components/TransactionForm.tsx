'use client'

import { useEffect, useMemo, useState } from 'react'
import { addTransaction } from '@/lib/transactions'
import { NewTransaction } from '@/types'
import { PlusCircle, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

const STORAGE_KEY = 'butce_kategori_onerileri'

/** Varsayılan öneriler; listede yoksa yazdığınız metin yine de kaydedilir */
const DEFAULT_CATEGORY_SUGGESTIONS = [
  'Market',
  'Yemek',
  'Dışarıda Yemek',
  'Ulaşım',
  'Eğlence',
  'Fatura',
  'Sağlık',
  'Kira',
  'Maaş',
  'Yatırım',
  'Diğer',
]

const CURRENCIES = ['EUR', 'TRY', 'USD', 'RON']

function loadStoredCategories(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function saveStoredCategories(list: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(list)]))
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0]
}

type ToastState = {
  type: 'success' | 'error'
  message: string
} | null

export default function TransactionForm({ onSuccess }: { onSuccess?: () => void }) {
  const [storedSuggestions, setStoredSuggestions] = useState<string[]>([])

  useEffect(() => {
    setStoredSuggestions(loadStoredCategories())
  }, [])

  const categorySuggestions = useMemo(() => {
    const merged = new Set([...DEFAULT_CATEGORY_SUGGESTIONS, ...storedSuggestions])
    return Array.from(merged).sort((a, b) => a.localeCompare(b, 'tr'))
  }, [storedSuggestions])

  const [form, setForm] = useState<NewTransaction>({
    date: getTodayDate(),
    category: '',
    description: '',
    currency: 'EUR',
    amount: 0,
    transaction_type: 'Gider',
  })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)

  function showToast(type: 'success' | 'error', message: string) {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  function rememberCategoryIfNew(trimmed: string) {
    const known = new Set(categorySuggestions)
    if (trimmed && !known.has(trimmed)) {
      const next = [...storedSuggestions, trimmed]
      saveStoredCategories(next)
      setStoredSuggestions(next)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const categoryTrim = form.category.trim()
    if (!categoryTrim) {
      showToast('error', 'Kategori girin veya listeden seçin.')
      return
    }

    if (!form.amount || form.amount <= 0) {
      showToast('error', 'Geçerli bir tutar giriniz.')
      return
    }

    const payload = { ...form, category: categoryTrim }

    setLoading(true)
    const result = await addTransaction(payload)
    setLoading(false)

    if (result.success) {
      rememberCategoryIfNew(categoryTrim)
      showToast('success', 'İşlem başarıyla eklendi!')
      setForm({
        date: getTodayDate(),
        category: '',
        description: '',
        currency: 'EUR',
        amount: 0,
        transaction_type: 'Gider',
      })
      onSuccess?.()
    } else {
      showToast('error', result.error ?? 'İşlem eklenirken hata oluştu.')
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-6">
        <PlusCircle className="w-5 h-5 text-sky-400" />
        <h2 className="text-lg font-semibold text-white">Yeni İşlem Ekle</h2>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 mb-4 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {toast.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Tarih</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">İşlem Tipi</label>
          <div className="flex gap-2">
            {(['Gelir', 'Gider'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setForm({ ...form, transaction_type: type })}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                  form.transaction_type === type
                    ? type === 'Gelir'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-rose-500/20 border-rose-500 text-rose-400'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="category-input" className="text-xs font-medium text-gray-400 uppercase tracking-wide">
            Kategori
          </label>
          <p className="text-xs text-gray-600 mb-0.5">
            Listeden seçin veya yeni kategori yazın; yazdığınız adlar bir sonraki sefer öneri olarak görünür.
          </p>
          <input
            id="category-input"
            type="text"
            list="category-suggestions"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Örn. Yemek veya kendi kategoriniz"
            autoComplete="off"
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          />
          <datalist id="category-suggestions">
            {categorySuggestions.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Kurum / Açıklama</label>
          <input
            type="text"
            placeholder="Kurum / Açıklama"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Tutar</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount === 0 ? '' : form.amount}
              onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
              required
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            >
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PlusCircle className="w-4 h-4" />
            )}
            {loading ? 'Kaydediliyor...' : 'İşlem Ekle'}
          </button>
        </div>
      </form>
    </div>
  )
}
