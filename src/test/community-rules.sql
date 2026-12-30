-- Disposable integration check. Run through a privileged test connection.
-- No test data is committed; never remove the ROLLBACK.
BEGIN;
DO $$
DECLARE test_id uuid := 'dba00000-0000-4000-8000-000000000001'; accepted boolean; current_votes integer; current_status text; i integer;
BEGIN
 INSERT INTO public.community_dapps(id,name,website,description,category,chain,creator_name) VALUES(test_id,'Integration check only','https://integration-check.example.org/dappatlas','Disposable transactional test of the community voting rules.','Lending','Ethereum','Integration test');
 FOR i IN 1..99 LOOP
  accepted := public.cast_community_vote(test_id,lpad(i::text,64,'0'));
  IF NOT accepted THEN RAISE EXCEPTION 'Unique vote rejected'; END IF;
 END LOOP;
 SELECT votes,status INTO current_votes,current_status FROM public.community_dapps WHERE id=test_id;
 IF current_votes<>99 OR current_status<>'pending' THEN RAISE EXCEPTION '99 votes must be pending'; END IF;
 accepted := public.cast_community_vote(test_id,lpad('99',64,'0'));
 IF accepted THEN RAISE EXCEPTION 'Duplicate vote accepted'; END IF;
 SELECT votes INTO current_votes FROM public.community_dapps WHERE id=test_id;
 IF current_votes<>99 THEN RAISE EXCEPTION 'Duplicate vote changed count'; END IF;
 accepted := public.cast_community_vote(test_id,lpad('100',64,'0'));
 SELECT votes,status INTO current_votes,current_status FROM public.community_dapps WHERE id=test_id;
 IF NOT accepted OR current_votes<>100 OR current_status<>'listed' THEN RAISE EXCEPTION '100 votes must list automatically'; END IF;
 IF has_function_privilege('anon','public.cast_community_vote(uuid,text)','EXECUTE') OR has_function_privilege('authenticated','public.cast_community_vote(uuid,text)','EXECUTE') THEN RAISE EXCEPTION 'Public roles must not cast direct votes'; END IF;
 IF has_table_privilege('anon','public.community_votes','SELECT') OR has_table_privilege('anon','public.community_dapps','UPDATE') THEN RAISE EXCEPTION 'Private votes or listing edits exposed'; END IF;
 FOR i IN 1..60 LOOP
  accepted := public.check_community_limit(repeat('c',64),'vote');
  IF NOT accepted THEN RAISE EXCEPTION 'Vote budget rejected early'; END IF;
 END LOOP;
 IF public.check_community_limit(repeat('c',64),'vote') THEN RAISE EXCEPTION 'Exhausted budget accepted'; END IF;
 RAISE NOTICE 'Community integration checks passed';
END $$;
ROLLBACK;
