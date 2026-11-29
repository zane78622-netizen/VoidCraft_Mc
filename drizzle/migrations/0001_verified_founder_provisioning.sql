CREATE TABLE public.founder_invites(email text PRIMARY KEY, granted_at timestamptz);
GRANT ALL ON public.founder_invites TO service_role;
ALTER TABLE public.founder_invites ENABLE ROW LEVEL SECURITY;
INSERT INTO public.founder_invites(email) VALUES('zane78622@gmail.com');
CREATE FUNCTION public.provision_verified_founder() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE rid uuid; BEGIN IF NEW.email_confirmed_at IS NOT NULL AND EXISTS(SELECT 1 FROM public.founder_invites WHERE email=lower(NEW.email) AND granted_at IS NULL) THEN SELECT id INTO rid FROM public.ranks WHERE system_key='founder'; INSERT INTO public.user_roles(user_id,rank_id) VALUES(NEW.id,rid) ON CONFLICT(user_id) DO UPDATE SET rank_id=EXCLUDED.rank_id; UPDATE public.founder_invites SET granted_at=now() WHERE email=lower(NEW.email); END IF; RETURN NEW; END $$;
CREATE TRIGGER verified_founder AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.provision_verified_founder();
CREATE POLICY application_questions_public ON public.records FOR SELECT TO anon,authenticated USING(kind='settings' AND title='Application questions');