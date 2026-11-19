BEGIN;
LOCK TABLE public.organizations, public.service_orders IN ACCESS EXCLUSIVE MODE;

-- Fail closed rather than discard an unrecognized legacy status.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.service_orders WHERE status NOT IN ('orcamento','aprovada','em_execucao','concluida','entregue','cancelada','draft','awaiting_approval','approved','in_progress','completed','delivered','cancelled')) THEN
    RAISE EXCEPTION 'Unmapped service order status: migration aborted';
  END IF;
END $$;

ALTER TABLE public.organizations ADD COLUMN service_order_last_number bigint NOT NULL DEFAULT 0;
ALTER TABLE public.organizations ADD CONSTRAINT organizations_service_order_last_number_check CHECK (service_order_last_number >= 0);
UPDATE public.organizations o SET service_order_last_number = existing.last_number
FROM (SELECT organization_id, max(number) last_number FROM public.service_orders GROUP BY organization_id) existing
WHERE o.id = existing.organization_id;

CREATE FUNCTION public.guard_service_order_counter() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF current_user IN ('anon','authenticated','service_role') AND
    ((TG_OP = 'INSERT' AND NEW.service_order_last_number <> 0) OR
     (TG_OP = 'UPDATE' AND NEW.service_order_last_number IS DISTINCT FROM OLD.service_order_last_number)) THEN
    RAISE EXCEPTION 'Service order counter is managed by PostgreSQL' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_service_order_counter() FROM PUBLIC, anon, authenticated, service_role;
CREATE TRIGGER guard_service_order_counter BEFORE INSERT OR UPDATE ON public.organizations
FOR EACH ROW EXECUTE FUNCTION public.guard_service_order_counter();

CREATE FUNCTION public.assign_service_order_number() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.number IS DISTINCT FROM OLD.number OR NEW.organization_id IS DISTINCT FROM OLD.organization_id THEN
      RAISE EXCEPTION 'Service order number and organization are immutable' USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;
  -- UPDATE locks this organization's row until commit. Concurrent inserts wait,
  -- then increment the committed value; failed inserts roll back the increment.
  UPDATE public.organizations
  SET service_order_last_number = service_order_last_number + 1
  WHERE id = NEW.organization_id
  RETURNING service_order_last_number INTO NEW.number;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Service order organization does not exist' USING ERRCODE = '23503';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.assign_service_order_number() FROM PUBLIC, anon, authenticated, service_role;
CREATE TRIGGER assign_service_order_number BEFORE INSERT OR UPDATE ON public.service_orders
FOR EACH ROW EXECUTE FUNCTION public.assign_service_order_number();

ALTER TABLE public.service_orders DROP CONSTRAINT service_orders_status_check;
-- Status translation must not change historical timestamps.
ALTER TABLE public.service_orders DISABLE TRIGGER touch_updated_at;
UPDATE public.service_orders SET status = CASE status
 WHEN 'orcamento' THEN 'draft' WHEN 'aprovada' THEN 'approved'
 WHEN 'em_execucao' THEN 'in_progress' WHEN 'concluida' THEN 'completed'
 WHEN 'entregue' THEN 'delivered' WHEN 'cancelada' THEN 'cancelled'
 ELSE status END
WHERE status IN ('orcamento','aprovada','em_execucao','concluida','entregue','cancelada');
ALTER TABLE public.service_orders ENABLE TRIGGER touch_updated_at;
ALTER TABLE public.service_orders ALTER COLUMN status SET DEFAULT 'draft';
ALTER TABLE public.service_orders ADD CONSTRAINT service_orders_status_check
CHECK (status IN ('draft','awaiting_approval','approved','in_progress','completed','delivered','cancelled'));
COMMIT;