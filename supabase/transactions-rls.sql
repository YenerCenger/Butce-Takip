-- transactions tablosu: anon anahtarla (girişsiz) okuma/yazma
-- Supabase Dashboard → SQL Editor → New query → yapıştır → Run
--
-- Uyarı: Bu politikalar anon (herkese açık) erişime izin verir.
-- Kişisel / prototip için uygundur; üretimde auth.uid() ile kısıtlamayı düşünün.

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "transactions_anon_all" ON public.transactions;

CREATE POLICY "transactions_anon_all"
  ON public.transactions
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- İsteğe bağlı: doğrudan authenticated kullanıcılar için de (ileride giriş eklerseniz)
-- DROP POLICY IF EXISTS "transactions_authenticated_all" ON public.transactions;
-- CREATE POLICY "transactions_authenticated_all"
--   ON public.transactions
--   FOR ALL
--   TO authenticated
--   USING (true)
--   WITH CHECK (true);
  