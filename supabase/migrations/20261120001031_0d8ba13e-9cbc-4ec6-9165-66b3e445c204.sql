DO $m$ DECLARE d text; BEGIN
 d := pg_get_functiondef('public.save_service_order(jsonb)'::regprocedure);
 d := replace(d, 'ERRCODE=''40001''', 'ERRCODE=''PT409''');
 EXECUTE d;
END $m$;