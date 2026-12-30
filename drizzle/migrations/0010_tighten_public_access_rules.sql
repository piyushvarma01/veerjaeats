-- Reviews: only the verified server flow (service role) or admins may create reviews
DROP POLICY IF EXISTS "Visitors can submit reviews" ON public.reviews;
REVOKE INSERT ON public.reviews FROM anon;
CREATE POLICY "Admins can create reviews" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));

-- Order items: hide unit_cost from customers
REVOKE SELECT ON public.order_items FROM anon, authenticated;
GRANT SELECT (id, order_id, product_id, product_name, size_id, size_label, price, quantity, created_at)
  ON public.order_items TO authenticated;

-- Product variants: hide cost_price and variants of inactive products
REVOKE SELECT ON public.product_variants FROM anon, authenticated;
GRANT SELECT (id, product_id, sku, label, price, mrp, stock, is_active, sort_order, created_at, updated_at, show_on_homepage)
  ON public.product_variants TO anon, authenticated;
DROP POLICY IF EXISTS "Public can view active variants" ON public.product_variants;
CREATE POLICY "Public can view active variants of active products" ON public.product_variants
  FOR SELECT TO anon, authenticated
  USING (
    (is_active AND EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id AND p.is_active
    ))
    OR private.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Payment settings: visitors only read the cash-on-delivery flag; the rest is admin-only
REVOKE SELECT ON public.payment_settings FROM anon;
GRANT SELECT (id, cod_enabled) ON public.payment_settings TO anon;
DROP POLICY IF EXISTS "Public payment method preferences" ON public.payment_settings;
CREATE POLICY "Checkout reads cash on delivery flag" ON public.payment_settings
  FOR SELECT TO anon USING (id);
CREATE POLICY "Admins view payment preferences" ON public.payment_settings
  FOR SELECT TO authenticated
  USING ((SELECT private.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

-- Contact messages: timestamps are always set by the database
CREATE OR REPLACE FUNCTION public.pin_customer_message_timestamps()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.created_at = now();
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.pin_customer_message_timestamps() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS customer_messages_pin_timestamps ON public.customer_messages;
CREATE TRIGGER customer_messages_pin_timestamps
  BEFORE INSERT ON public.customer_messages
  FOR EACH ROW EXECUTE FUNCTION public.pin_customer_message_timestamps();