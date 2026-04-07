import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | null = null

/** Eski JWT anon key veya yeni publishable key (Dashboard → Connect) */
export function getSupabaseKeyFromEnv(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim()
  )
}

function isPlaceholderUrl(url: string) {
  return /xxxx|your-project|placeholder/i.test(url)
}

function isPlaceholderKey(key: string) {
  const k = key.trim()
  if (k.startsWith('sb_publishable_')) return k.length < 35
  if (k.startsWith('eyJ')) return k.length < 80 || /^eyJxxx/i.test(k)
  return k.length < 20
}

export function getSupabaseClient(): SupabaseClient {
  if (_client) return _client

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = getSupabaseKeyFromEnv()

  if (!url || !key) {
    throw new Error(
      '.env.local içinde NEXT_PUBLIC_SUPABASE_URL ve şunlardan biri tanımlı olmalı: NEXT_PUBLIC_SUPABASE_ANON_KEY veya NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY (Supabase Connect ekranı).'
    )
  }

  if (isPlaceholderUrl(url) || isPlaceholderKey(key)) {
    throw new Error(
      'Supabase URL ve anahtar gerçek proje değerleriyle doldurulmalı.'
    )
  }

  _client = createClient(url, key)
  return _client
}
