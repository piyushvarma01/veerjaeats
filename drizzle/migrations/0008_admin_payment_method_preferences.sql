CREATE TABLE public.payment_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 cod_enabled boolean NOT NULL DEFAULT true,
 upi_enabled boolean NOT NULL DEFAULT true,
 cards_enabled boolean NOT NULL DEFAULT true,
 netbanking_enabled boolean NOT NULL DEFAULT true,
 wallets_enabled boolean NOT NULL DEFAULT false
);
GRANT SELECT ON public.payment_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.payment_settings TO authenticated;
GRANT ALL ON public.payment_settings TO service_role;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public payment method preferences" ON public.payment_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins create payment preferences" ON public.payment_settings FOR INSERT TO authenticated WITH CHECK ((SELECT private.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins update payment preferences" ON public.payment_settings FOR UPDATE TO authenticated USING ((SELECT private.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT private.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
INSERT INTO public.payment_settings (id) VALUES (true);