BEGIN;
ALTER TABLE public.organizations ADD COLUMN logo_data text;
ALTER TABLE public.service_orders ADD COLUMN complaint text NOT NULL DEFAULT '', ADD COLUMN diagnosis text NOT NULL DEFAULT '', ADD COLUMN discount numeric(14,2) NOT NULL DEFAULT 0, ADD COLUMN customer_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN vehicle_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN revision integer NOT NULL DEFAULT 1, ADD COLUMN change_history jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.service_order_items ADD COLUMN category text NOT NULL DEFAULT 'service', ADD COLUMN position integer NOT NULL DEFAULT 0;
ALTER TABLE public.service_orders ADD CONSTRAINT orders_detail_limits CHECK(length(complaint)<=5000 AND length(diagnosis)<=5000 AND length(coalesce(notes,''))<=5000 AND discount>=0 AND discount<=100000000 AND revision>0);
ALTER TABLE public.service_order_items ADD CONSTRAINT items_detail_limits CHECK(category IN ('service','labor','part') AND length(description)<=500 AND quantity<=100000 AND unit_price<=10000000 AND position>=0);
ALTER TABLE public.organizations ADD CONSTRAINT organization_logo_limit CHECK(logo_data IS NULL OR (length(logo_data)<=700000 AND logo_data ~ '^data:image/(png|jpeg);base64,'));
UPDATE public.service_orders s SET customer_snapshot=to_jsonb(c)-'organization_id'-'created_at'-'updated_at',vehicle_snapshot=to_jsonb(v)-'organization_id'-'created_at'-'updated_at' FROM public.customers c,public.vehicles v WHERE c.id=s.customer_id AND v.id=s.vehicle_id AND c.organization_id=s.organization_id AND v.organization_id=s.organization_id;
INSERT INTO public.plan_features(plan_id,feature_key,limit_value) SELECT id,'service_orders_advanced',1 FROM public.plans WHERE code IN ('trial','professional') ON CONFLICT(plan_id,feature_key) DO NOTHING;

CREATE FUNCTION public.service_order_access() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS(SELECT 1 FROM public.organization_members m JOIN public.subscriptions s ON s.organization_id=m.organization_id JOIN public.plan_features f ON f.plan_id=s.plan_id WHERE m.user_id=auth.uid() AND f.feature_key='service_orders_advanced' AND coalesce(f.limit_value,0)>0 AND (s.status='active' OR (s.status='trial' AND s.trial_end>now()))) $$;
REVOKE ALL ON FUNCTION public.service_order_access() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.service_order_access() TO authenticated;

CREATE FUNCTION public.record_order_change() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
DECLARE before_value jsonb; after_value jsonb;
BEGIN
 IF TG_OP='INSERT' THEN
   SELECT to_jsonb(c)-'organization_id'-'created_at'-'updated_at' INTO NEW.customer_snapshot FROM public.customers c WHERE c.id=NEW.customer_id AND c.organization_id=NEW.organization_id;
   SELECT to_jsonb(v)-'organization_id'-'created_at'-'updated_at' INTO NEW.vehicle_snapshot FROM public.vehicles v WHERE v.id=NEW.vehicle_id AND v.organization_id=NEW.organization_id;
   NEW.revision:=1;
   NEW.change_history:=jsonb_build_array(jsonb_build_object('at',now(),'actor',auth.uid(),'action','created','status',NEW.status));
 ELSE
   NEW.customer_snapshot:=OLD.customer_snapshot; NEW.vehicle_snapshot:=OLD.vehicle_snapshot;
   NEW.revision:=OLD.revision+1;
   before_value:=to_jsonb(OLD)-'change_history'; after_value:=to_jsonb(NEW)-'change_history';
   NEW.change_history:=OLD.change_history || jsonb_build_array(jsonb_build_object('at',now(),'actor',auth.uid(),'action','updated','before',before_value,'after',after_value));
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.record_order_change() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER record_order_change BEFORE INSERT OR UPDATE ON public.service_orders FOR EACH ROW EXECUTE FUNCTION public.record_order_change();

CREATE FUNCTION public.save_service_order(payload jsonb) RETURNS uuid LANGUAGE plpgsql SET search_path='' AS $$
DECLARE org uuid; cid uuid; vid uuid; oid uuid; current_revision integer; item jsonb; subtotal numeric:=0; disc numeric; cust jsonb; veh jsonb;
BEGIN
 SELECT organization_id INTO STRICT org FROM public.organization_members WHERE user_id=auth.uid();
 IF jsonb_typeof(payload->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(payload->'items')>100 THEN RAISE EXCEPTION 'Lista de itens inválida'; END IF;
 disc:=coalesce((payload->>'discount')::numeric,0);
 FOR item IN SELECT value FROM jsonb_array_elements(payload->'items') LOOP
  IF length(trim(coalesce(item->>'description',''))) NOT BETWEEN 1 AND 500 OR (item->>'category') NOT IN ('service','labor','part') OR coalesce((item->>'quantity')::numeric,0)<=0 OR (item->>'quantity')::numeric>100000 OR coalesce((item->>'unit_price')::numeric,-1)<0 OR (item->>'unit_price')::numeric>10000000 THEN RAISE EXCEPTION 'Item inválido'; END IF;
  subtotal:=subtotal+round((item->>'quantity')::numeric*(item->>'unit_price')::numeric,2);
 END LOOP;
 IF disc<0 OR disc>subtotal THEN RAISE EXCEPTION 'Desconto deve estar entre zero e o subtotal'; END IF;
 IF payload->>'id' IS NOT NULL THEN
  oid:=(payload->>'id')::uuid;
  SELECT revision,customer_id,vehicle_id INTO current_revision,cid,vid FROM public.service_orders WHERE id=oid AND organization_id=org FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ordem não encontrada'; END IF;
  IF current_revision IS DISTINCT FROM (payload->>'revision')::integer THEN RAISE EXCEPTION 'Ordem alterada por outra pessoa. Atualize a página.' USING ERRCODE='40001'; END IF;
  UPDATE public.service_orders SET complaint=coalesce(payload->>'complaint',''),diagnosis=coalesce(payload->>'diagnosis',''),notes=coalesce(payload->>'notes',''),discount=disc,status=payload->>'status' WHERE id=oid AND organization_id=org;
 ELSE
  cid:=nullif(payload->>'customer_id','')::uuid; vid:=nullif(payload->>'vehicle_id','')::uuid;
  IF cid IS NULL THEN
   cust:=payload->'customer';
   IF length(trim(coalesce(cust->>'name',''))) NOT BETWEEN 2 AND 120 OR length(coalesce(cust->>'phone',''))>20 OR length(coalesce(cust->>'document',''))>20 OR length(coalesce(cust->>'email',''))>255 THEN RAISE EXCEPTION 'Cliente inválido'; END IF;
   INSERT INTO public.customers(organization_id,name,phone,document,email) VALUES(org,trim(cust->>'name'),nullif(cust->>'phone',''),nullif(cust->>'document',''),nullif(cust->>'email','')) RETURNING id INTO cid;
  END IF;
  IF vid IS NULL THEN
   veh:=payload->'vehicle';
   IF coalesce(veh->>'plate','') !~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$' OR length(coalesce(veh->>'make',''))>120 OR length(coalesce(veh->>'model',''))>120 THEN RAISE EXCEPTION 'Veículo inválido'; END IF;
   INSERT INTO public.vehicles(organization_id,customer_id,plate,make,model,year,mileage) VALUES(org,cid,veh->>'plate',nullif(veh->>'make',''),nullif(veh->>'model',''),nullif(veh->>'year','')::integer,nullif(veh->>'mileage','')::integer) RETURNING id INTO vid;
  END IF;
  INSERT INTO public.service_orders(organization_id,customer_id,vehicle_id,complaint,diagnosis,notes,discount,status) VALUES(org,cid,vid,coalesce(payload->>'complaint',''),coalesce(payload->>'diagnosis',''),coalesce(payload->>'notes',''),disc,payload->>'status') RETURNING id INTO oid;
 END IF;
 DELETE FROM public.service_order_items WHERE service_order_id=oid AND organization_id=org;
 INSERT INTO public.service_order_items(organization_id,service_order_id,description,quantity,unit_price,category,position) SELECT org,oid,value->>'description',(value->>'quantity')::numeric,(value->>'unit_price')::numeric,value->>'category',ordinality::integer-1 FROM jsonb_array_elements(payload->'items') WITH ORDINALITY;
 RETURN oid;
END $$;
REVOKE ALL ON FUNCTION public.save_service_order(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_service_order(jsonb) TO authenticated;
CREATE INDEX orders_org_created ON public.service_orders(organization_id,created_at DESC);
CREATE INDEX items_order_position ON public.service_order_items(service_order_id,position);
COMMIT;