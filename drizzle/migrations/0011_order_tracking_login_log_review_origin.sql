ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'processing';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'out_for_delivery';

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tracking_number text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS courier_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tracking_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS expected_delivery date;

CREATE TABLE public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status public.order_status NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_status_history_order_idx ON public.order_status_history (order_id, created_at);
GRANT SELECT ON public.order_status_history TO authenticated;
GRANT ALL ON public.order_status_history TO service_role;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers and admins view order history" ON public.order_status_history
  FOR SELECT TO authenticated
  USING (
    order_id IN (SELECT o.id FROM public.orders o WHERE o.user_id = (SELECT auth.uid()))
    OR (SELECT private.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

CREATE FUNCTION public.log_order_status() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.order_status_history (order_id, status) VALUES (NEW.id, NEW.status);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.log_order_status() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER orders_log_status AFTER INSERT OR UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.log_order_status();

INSERT INTO public.order_status_history (order_id, status, created_at)
  SELECT id, 'new'::public.order_status, created_at FROM public.orders;
INSERT INTO public.order_status_history (order_id, status, created_at)
  SELECT id, status, updated_at FROM public.orders WHERE status <> 'new'::public.order_status;

GRANT SELECT ON public.customers TO authenticated;
CREATE POLICY "Customers view own delivery details" ON public.customers
  FOR SELECT TO authenticated
  USING (id IN (SELECT o.customer_id FROM public.orders o WHERE o.user_id = (SELECT auth.uid())));

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS admin_created boolean NOT NULL DEFAULT false;
UPDATE public.reviews SET admin_created = true WHERE order_id IS NULL AND user_id IS NULL;

CREATE TABLE public.login_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL DEFAULT '',
  method text NOT NULL DEFAULT 'password',
  user_agent text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_events_user_idx ON public.login_events (user_id, created_at DESC);
GRANT SELECT, INSERT ON public.login_events TO authenticated;
GRANT ALL ON public.login_events TO service_role;
ALTER TABLE public.login_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users record own sign-ins" ON public.login_events
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Users and admins view sign-ins" ON public.login_events
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER PUBLICATION supabase_realtime ADD TABLE public.order_status_history;