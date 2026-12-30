CREATE TABLE public.community_request_limits (actor_hash text NOT NULL CHECK (char_length(actor_hash)=64), action text NOT NULL CHECK(action IN ('submit','vote','session')), window_started_at timestamptz NOT NULL DEFAULT now(), requests integer NOT NULL DEFAULT 0 CHECK(requests>=0), PRIMARY KEY(actor_hash,action));
GRANT ALL ON public.community_request_limits TO service_role;
ALTER TABLE public.community_request_limits ENABLE ROW LEVEL SECURITY;
CREATE INDEX community_request_limits_window_idx ON public.community_request_limits(window_started_at);
CREATE FUNCTION public.check_community_limit(p_actor_hash text,p_action text) RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$ DECLARE allowed_count integer; window_length interval; current_count integer; BEGIN
 CASE p_action WHEN 'submit' THEN allowed_count:=5; window_length:=interval '1 hour'; WHEN 'vote' THEN allowed_count:=60;window_length:=interval '1 minute';WHEN 'session' THEN allowed_count:=20;window_length:=interval '1 minute';ELSE RAISE EXCEPTION 'Invalid action';END CASE;
 DELETE FROM public.community_request_limits WHERE (actor_hash,action) IN (SELECT actor_hash,action FROM public.community_request_limits WHERE window_started_at < now()-interval '1 day' LIMIT 100);
 INSERT INTO public.community_request_limits(actor_hash,action,window_started_at,requests) VALUES(p_actor_hash,p_action,now(),1) ON CONFLICT(actor_hash,action) DO UPDATE SET requests=CASE WHEN community_request_limits.window_started_at+window_length<=now() THEN 1 ELSE LEAST(community_request_limits.requests+1,allowed_count+1) END,window_started_at=CASE WHEN community_request_limits.window_started_at+window_length<=now() THEN now() ELSE community_request_limits.window_started_at END RETURNING requests INTO current_count;
 RETURN current_count<=allowed_count;
 END; $$;
REVOKE EXECUTE ON FUNCTION public.check_community_limit(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.check_community_limit(text,text) TO service_role;