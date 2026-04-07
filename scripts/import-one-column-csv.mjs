/**
 * Excel'de tek sütunda virgülle ayrılmış satırlar (her hücre = bir CSV satırı) için import.
 *
 * Beklenen satır formatı (İngilizce başlıklar):
 *   date,category,description,currency,amount,transaction_type
 *
 * Tarih: DD/MM/YY veya DD/MM/YYYY veya YYYY-MM-DD
 * transaction_type: Gelir | Gider
 *
 * Kullanım:
 *   npm run import:csv -- veri.txt
 * veya çıktıyı dosyaya yapıştırıp:
 *   npm run import:csv -- ./harcamalar.txt
 *
 * Ortam: .env.local içinde NEXT_PUBLIC_SUPABASE_URL ve
 * NEXT_PUBLIC_SUPABASE_ANON_KEY veya NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

/**
 * Node'un --env-file desteği her sürümde / Windows'ta güvenilir olmadığı için
 * proje kökündeki .env.local dosyasını burada yüklüyoruz.
 */
function loadEnvLocal() {
  const paths = [resolve(process.cwd(), '.env.local'), resolve(process.cwd(), '.env')]
  for (const envPath of paths) {
    if (!existsSync(envPath)) continue
    let text = readFileSync(envPath, 'utf8')
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
    for (const line of text.split(/\r?\n/)) {
      const t = line.trim()
      if (!t || t.startsWith('#')) continue
      const eq = t.indexOf('=')
      if (eq === -1) continue
      const key = t.slice(0, eq).trim()
      let val = t.slice(eq + 1).trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1)
      }
      process.env[key] = val
    }
    break
  }
}

loadEnvLocal()

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim()

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    'Hata: .env.local içinde NEXT_PUBLIC_SUPABASE_URL ve şunlardan biri gerekli:\n' +
      '  NEXT_PUBLIC_SUPABASE_ANON_KEY veya NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY'
  )
  console.error('Çalıştırma: npm run import:csv -- ./harcamalar.txt')
  process.exit(1)
}

/** DD/MM/YY → YYYY-MM-DD (2 haneli yıl 2000–2099) */
function parseAmount(s) {
  const t = s.replace(/\s/g, '')
  if (!t) return NaN
  if (t.includes(',') && t.includes('.')) {
    const lastComma = t.lastIndexOf(',')
    const lastDot = t.lastIndexOf('.')
    if (lastComma > lastDot) return parseFloat(t.replace(/\./g, '').replace(',', '.'))
    return parseFloat(t.replace(/,/g, ''))
  }
  if (t.includes(',') && !t.includes('.')) return parseFloat(t.replace(',', '.'))
  return parseFloat(t)
}

function parseDateToIso(s) {
  const t = s.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t
  const m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)
  if (!m) throw new Error(`Tarih çözülemedi: "${s}"`)
  let [, d, mo, y] = m
  d = d.padStart(2, '0')
  mo = mo.padStart(2, '0')
  if (y.length === 2) y = String(2000 + parseInt(y, 10))
  return `${y}-${mo}-${d}`
}

/**
 * Virgüllü satır: sonda currency, amount, Gelir|Gider sabit; ortada açıklamada virgül olabilir.
 */
function parseDataLine(line) {
  const parts = line.split(',').map((p) => p.trim())
  if (parts.length < 6) return null

  const islemTipi = parts[parts.length - 1]
  if (islemTipi !== 'Gelir' && islemTipi !== 'Gider') return null

  const tutarRaw = parts[parts.length - 2].trim()
  const paraBirimi = parts[parts.length - 3]
  if (!/^[A-Z]{3}$/.test(paraBirimi)) return null

  const tarihRaw = parts[0]
  const kategori = parts[1]
  const aciklama = parts.slice(2, parts.length - 3).join(',') || ''

  const tutar = parseAmount(tutarRaw)
  if (Number.isNaN(tutar)) return null

  /** Supabase şeması: date, category, description, currency, amount, transaction_type */
  return {
    date: parseDateToIso(tarihRaw),
    category: kategori,
    description: aciklama,
    currency: paraBirimi,
    amount: tutar,
    transaction_type: islemTipi,
  }
}

function isHeaderLine(line) {
  const lower = line.toLowerCase()
  return (
    lower.includes('date') &&
    lower.includes('category') &&
    (lower.includes('transaction_type') || lower.includes('transaction'))
  )
}

function readLinesFromFile(path) {
  const text = readFileSync(path, 'utf8')
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
}

async function main() {
  const fileArg = process.argv[2]
  let lines = []

  if (fileArg && existsSync(fileArg)) {
    lines = readLinesFromFile(fileArg)
    console.log(`Dosya okundu: ${fileArg} (${lines.length} satır)`)
  } else if (fileArg) {
    console.error(`Dosya bulunamadı: ${fileArg}`)
    process.exit(1)
  } else {
    console.error('Kullanım: npm run import:csv -- <dosya.txt>')
    console.error('Dosyada her satır şu formatta olmalı: date,category,description,currency,amount,transaction_type')
    process.exit(1)
  }

  const rows = []
  let skipped = 0

  for (const line of lines) {
    if (isHeaderLine(line)) {
      skipped++
      continue
    }
    const row = parseDataLine(line)
    if (!row) {
      console.warn('Atlandı (format uymuyor):', line.slice(0, 80) + (line.length > 80 ? '…' : ''))
      skipped++
      continue
    }
    rows.push(row)
  }

  if (rows.length === 0) {
    console.error('İçe aktarılacak geçerli satır yok.')
    process.exit(1)
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

  const chunkSize = 100
  let inserted = 0
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize)
    const { error } = await supabase.from('transactions').insert(chunk)
    if (error) {
      console.error('Supabase hatası:', error.message)
      process.exit(1)
    }
    inserted += chunk.length
    console.log(`Yazıldı: ${inserted} / ${rows.length}`)
  }

  console.log(`Tamamlandı. ${inserted} kayıt eklendi. (${skipped} satır başlık veya hatalı olarak atlandı)`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
