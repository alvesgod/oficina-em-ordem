-- Agenda simples, configurações do orçamento em PDF e correção do acesso do plano.
BEGIN;

-- 1. O status gravado no trial é 'trialing' (não 'trial'); a função antiga sempre retornava falso.
--    SECURITY DEFINER porque membros "staff" não leem subscriptions; retorna apenas um booleano
--    sobre a oficina do próprio usuário autenticado.
CREATE OR REPLACE FUNCTION public.service_order_access() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.organization_members m
    JOIN public.subscriptions s ON s.organization_id = m.organization_id
    JOIN public.plan_features f ON f.plan_id = s.plan_id
    WHERE m.user_id = auth.uid()
      AND f.feature_key = 'service_orders_advanced' AND coalesce(f.limit_value, 0) > 0
      AND (s.status = 'active' OR (s.status = 'trialing' AND s.trial_end > now()))
  )
$$;
REVOKE ALL ON FUNCTION public.service_order_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.service_order_access() TO authenticated;

-- 2. Configurações do orçamento em PDF (por oficina).
ALTER TABLE public.organizations
  ADD COLUMN quote_validity_days integer NOT NULL DEFAULT 7,
  ADD COLUMN warranty_days integer NOT NULL DEFAULT 90,
  ADD COLUMN show_signature boolean NOT NULL DEFAULT true,
  ADD COLUMN quote_footer text NOT NULL DEFAULT '';
ALTER TABLE public.organizations ADD CONSTRAINT organizations_quote_settings_check
  CHECK (quote_validity_days BETWEEN 0 AND 365 AND warranty_days BETWEEN 0 AND 3650 AND length(quote_footer) <= 500);

-- 3. Agenda: visitas marcadas pelo cliente.
CREATE TABLE public.agenda_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  customer_id uuid,
  vehicle_id uuid,
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 2 AND 120),
  starts_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 60 CHECK (duration_minutes BETWEEN 5 AND 1440),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'done', 'cancelled', 'no_show')),
  notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Veículo só com cliente: a FK composta abaixo não é verificada quando customer_id é nulo.
  CHECK (vehicle_id IS NULL OR customer_id IS NOT NULL),
  FOREIGN KEY (organization_id, customer_id) REFERENCES public.customers(organization_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organization_id, customer_id, vehicle_id) REFERENCES public.vehicles(organization_id, customer_id, id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_events TO authenticated;
GRANT ALL ON public.agenda_events TO service_role;
ALTER TABLE public.agenda_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY agenda_member_access ON public.agenda_events FOR ALL TO authenticated
  USING (public.org_access(organization_id)) WITH CHECK (public.org_access(organization_id));
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.agenda_events
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE INDEX agenda_org_starts ON public.agenda_events (organization_id, starts_at);
CREATE INDEX agenda_customer_vehicle ON public.agenda_events (organization_id, customer_id, vehicle_id);

-- 4. Histórico do veículo e buscas.
CREATE INDEX orders_org_vehicle_created ON public.service_orders (organization_id, vehicle_id, created_at DESC);
CREATE INDEX orders_org_status ON public.service_orders (organization_id, status);

COMMIT;
