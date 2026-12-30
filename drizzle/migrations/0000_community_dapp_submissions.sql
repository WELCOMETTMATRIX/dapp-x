CREATE TABLE public.community_dapps (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80), website text NOT NULL UNIQUE CHECK (char_length(website) <= 500 AND website ~ '^https://'), description text NOT NULL CHECK (char_length(description) BETWEEN 30 AND 1200), category text NOT NULL CHECK (char_length(category) BETWEEN 1 AND 80), chain text NOT NULL CHECK (char_length(chain) BETWEEN 1 AND 80), creator_name text NOT NULL CHECK (char_length(creator_name) BETWEEN 2 AND 80), links jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(links) = 'object' AND octet_length(links::text) <= 4000), votes integer NOT NULL DEFAULT 0 CHECK (votes >= 0), status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','listed')), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.community_dapps TO anon, authenticated;
GRANT ALL ON public.community_dapps TO service_role;
ALTER TABLE public.community_dapps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public community catalog" ON public.community_dapps FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX community_dapps_status_votes_idx ON public.community_dapps(status, votes DESC, id);
CREATE INDEX community_dapps_created_idx ON public.community_dapps(created_at DESC, id);
CREATE TABLE public.community_votes (
 community_dapp_id uuid NOT NULL REFERENCES public.community_dapps(id) ON DELETE CASCADE, voter_hash text NOT NULL CHECK (char_length(voter_hash) = 64), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (community_dapp_id, voter_hash)
);
GRANT ALL ON public.community_votes TO service_role;
ALTER TABLE public.community_votes ENABLE ROW LEVEL SECURITY;
CREATE INDEX community_votes_voter_idx ON public.community_votes(voter_hash);
CREATE FUNCTION public.update_community_vote_count() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
 UPDATE public.community_dapps SET votes = votes + 1, status = CASE WHEN votes + 1 >= 100 THEN 'listed' ELSE 'pending' END WHERE id = NEW.community_dapp_id;
 RETURN NEW; END; $$;
CREATE TRIGGER community_vote_added AFTER INSERT ON public.community_votes FOR EACH ROW EXECUTE FUNCTION public.update_community_vote_count();
CREATE FUNCTION public.cast_community_vote(p_dapp_id uuid, p_voter_hash text) RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$ DECLARE inserted_count integer; BEGIN
 INSERT INTO public.community_votes(community_dapp_id, voter_hash) VALUES (p_dapp_id, p_voter_hash) ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS inserted_count = ROW_COUNT;
 RETURN inserted_count = 1; END; $$;
REVOKE EXECUTE ON FUNCTION public.cast_community_vote(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cast_community_vote(uuid,text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.update_community_vote_count() FROM PUBLIC, anon, authenticated;