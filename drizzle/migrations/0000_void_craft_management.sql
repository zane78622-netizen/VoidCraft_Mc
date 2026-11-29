CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, minecraft_username text NOT NULL CHECK (minecraft_username ~ '^[A-Za-z0-9_]{3,16}$'), last_seen timestamptz, preferences jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, UPDATE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.ranks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text UNIQUE NOT NULL, color text NOT NULL DEFAULT 'violet', weight integer NOT NULL DEFAULT 0, permissions text[] NOT NULL DEFAULT '{}', system_key text UNIQUE);
GRANT SELECT ON public.ranks TO anon, authenticated; GRANT ALL ON public.ranks TO service_role;
ALTER TABLE public.ranks ENABLE ROW LEVEL SECURITY;
CREATE POLICY ranks_read ON public.ranks FOR SELECT TO anon,authenticated USING (true);
INSERT INTO public.ranks(name,color,weight,permissions,system_key) VALUES ('T-Helper','mint',10,ARRAY['tickets'],'t-helper'),('Helper','green',20,ARRAY['tickets'],'helper'),('Moderator','blue',30,ARRAY['tickets','punishments'],'moderator'),('Admin','red',40,ARRAY['tickets','punishments','applications','rules','announcements','audit'],'admin'),('Supervisor','cyan',50,ARRAY['tickets','punishments','applications','rules','announcements','audit','staff'],'supervisor'),('Manager','pink',60,ARRAY['tickets','punishments','applications','rules','announcements','audit','staff','settings'],'manager'),('Co-Founder','gold',70,ARRAY['tickets','punishments','applications','rules','announcements','audit','staff','settings'],'co-founder'),('Founder','violet',80,ARRAY['*'],'founder');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, rank_id uuid NOT NULL REFERENCES public.ranks(id), UNIQUE(user_id));
GRANT SELECT ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.permission_overrides (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, permission text NOT NULL, allowed boolean NOT NULL, PRIMARY KEY(user_id,permission));
GRANT SELECT ON public.permission_overrides TO authenticated; GRANT ALL ON public.permission_overrides TO service_role;
ALTER TABLE public.permission_overrides ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.is_founder(u uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM user_roles ur JOIN ranks r ON r.id=ur.rank_id WHERE ur.user_id=u AND r.system_key='founder') $$;
CREATE FUNCTION public.can_manage(u uuid,p text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.is_founder(u) OR COALESCE((SELECT allowed FROM permission_overrides WHERE user_id=u AND permission=p),(SELECT '*'=ANY(r.permissions) OR p=ANY(r.permissions) FROM user_roles ur JOIN ranks r ON r.id=ur.rank_id WHERE ur.user_id=u),false) $$;
REVOKE ALL ON FUNCTION public.is_founder(uuid), public.can_manage(uuid,text) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.is_founder(uuid), public.can_manage(uuid,text) TO authenticated, service_role;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING (id=auth.uid() OR public.can_manage(auth.uid(),'staff') OR EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=profiles.id));
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated USING (id=auth.uid()) WITH CHECK(id=auth.uid());
CREATE POLICY role_read ON public.user_roles FOR SELECT TO authenticated USING(true);
CREATE POLICY overrides_read ON public.permission_overrides FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.can_manage(auth.uid(),'staff'));
CREATE FUNCTION public.create_minecraft_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id,minecraft_username) VALUES (NEW.id,COALESCE(NEW.raw_user_meta_data->>'minecraft_username','Player_'||substr(replace(NEW.id::text,'-',''),1,8))); RETURN NEW; END $$;
CREATE TRIGGER create_minecraft_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_minecraft_profile();
CREATE TABLE public.records (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), number bigint GENERATED ALWAYS AS IDENTITY UNIQUE, kind text NOT NULL CHECK(kind IN ('tickets','applications','rules','announcements','punishments','notifications','settings')), owner_id uuid, title text NOT NULL CHECK(length(title) BETWEEN 1 AND 200), category text NOT NULL DEFAULT 'General', status text NOT NULL DEFAULT 'Open', assigned_to uuid, body text NOT NULL DEFAULT '', payload jsonb NOT NULL DEFAULT '{}', position integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.records TO anon,authenticated; GRANT ALL ON public.records TO service_role;
ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_content ON public.records FOR SELECT TO anon,authenticated USING(kind IN ('rules','announcements') AND status='Published');
CREATE POLICY private_records ON public.records FOR SELECT TO authenticated USING(owner_id=auth.uid() OR public.can_manage(auth.uid(),kind));
CREATE TABLE public.messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), record_id uuid NOT NULL REFERENCES public.records(id) ON DELETE CASCADE, author_id uuid NOT NULL, body text NOT NULL CHECK(length(body) BETWEEN 1 AND 10000), internal boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.messages TO authenticated; GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY message_read ON public.messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.records r WHERE r.id=record_id AND (public.can_manage(auth.uid(),r.kind) OR (r.owner_id=auth.uid() AND NOT internal))));
CREATE TABLE public.audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid, action text NOT NULL, target_id uuid, details jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.audit_logs TO authenticated; GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_read ON public.audit_logs FOR SELECT TO authenticated USING(public.can_manage(auth.uid(),'audit'));
CREATE INDEX records_kind_created ON public.records(kind,created_at DESC); CREATE INDEX records_owner ON public.records(owner_id); CREATE INDEX messages_record ON public.messages(record_id,created_at); CREATE INDEX role_rank ON public.user_roles(rank_id);
CREATE FUNCTION public.manage_record(input jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE u uuid:=auth.uid(); k text:=input->>'kind'; action text:=input->>'action'; target uuid:=(input->>'id')::uuid; r records; result uuid; s text; cat text;
BEGIN
IF u IS NULL THEN RAISE EXCEPTION 'Sign in to continue'; END IF;
IF action='create' THEN
IF k NOT IN ('tickets','applications') AND NOT public.can_manage(u,k) THEN RAISE EXCEPTION 'Permission denied'; END IF;
cat:=COALESCE(input->>'category','General');
IF k='tickets' AND cat NOT IN ('Technical Support','Complaints','Player Reports','Unban Requests','General Questions','Other Issues') THEN RAISE EXCEPTION 'Invalid ticket category'; END IF;
s:=CASE WHEN k IN ('rules','announcements') THEN 'Published' WHEN k='applications' THEN 'Pending' WHEN k='settings' THEN 'Active' WHEN k='punishments' THEN 'Active' ELSE 'Open' END;
INSERT INTO records(kind,owner_id,title,category,status,body,payload,position) VALUES(k,u,input->>'title',cat,s,COALESCE(input->>'body',''),COALESCE(input->'payload','{}'),COALESCE((input->>'position')::integer,0)) RETURNING id INTO result;
ELSE
SELECT * INTO r FROM records WHERE id=target FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Record not found'; END IF;
IF NOT public.can_manage(u,r.kind) THEN RAISE EXCEPTION 'Permission denied'; END IF;
result:=target;
IF action='delete' THEN DELETE FROM records WHERE id=target;
ELSIF action='update' THEN
s:=COALESCE(input->>'status',r.status);
IF r.kind='tickets' AND s NOT IN ('Open','In progress','Closed') THEN RAISE EXCEPTION 'Invalid ticket status'; END IF;
IF r.kind='applications' AND s NOT IN ('Pending','Accepted','Rejected') THEN RAISE EXCEPTION 'Invalid application status'; END IF;
UPDATE records SET title=COALESCE(input->>'title',title),body=COALESCE(input->>'body',body),category=COALESCE(input->>'category',category),status=s,assigned_to=CASE WHEN input ? 'assigned_to' THEN (input->>'assigned_to')::uuid ELSE assigned_to END,payload=COALESCE(input->'payload',payload),position=COALESCE((input->>'position')::integer,position),updated_at=now() WHERE id=target;
IF r.kind='applications' AND s<>r.status THEN INSERT INTO records(kind,owner_id,title,body,status) VALUES('notifications',r.owner_id,'Application '||lower(s),'Your staff application has been '||lower(s)||'.','Unread'); END IF;
ELSE RAISE EXCEPTION 'Invalid action'; END IF;
END IF;
INSERT INTO audit_logs(actor_id,action,target_id,details) VALUES(u,COALESCE(k,r.kind)||'.'||action,result,jsonb_build_object('title',COALESCE(input->>'title',r.title),'status',input->>'status'));
RETURN result;
END $$;
CREATE FUNCTION public.send_message(target uuid,content text,staff_note boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE u uuid:=auth.uid(); r records; result uuid; BEGIN
SELECT * INTO r FROM records WHERE id=target;
IF u IS NULL OR NOT FOUND OR NOT (public.can_manage(u,r.kind) OR (r.owner_id=u AND NOT staff_note AND r.kind IN ('tickets','applications'))) THEN RAISE EXCEPTION 'Permission denied'; END IF;
IF r.kind='tickets' AND r.status='Closed' THEN RAISE EXCEPTION 'Reopen this ticket before replying'; END IF;
INSERT INTO messages(record_id,author_id,body,internal) VALUES(target,u,content,staff_note) RETURNING id INTO result;
UPDATE records SET updated_at=now() WHERE id=target;
INSERT INTO audit_logs(actor_id,action,target_id) VALUES(u,CASE WHEN staff_note THEN 'note.add' ELSE 'reply.add' END,target);
RETURN result; END $$;
CREATE FUNCTION public.manage_staff(input jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE u uuid:=auth.uid(); target uuid:=(input->>'user_id')::uuid; rid uuid:=(input->>'rank_id')::uuid; old_rank uuid; BEGIN
IF u IS NULL OR NOT public.can_manage(u,'staff') THEN RAISE EXCEPTION 'Permission denied'; END IF;
IF (public.is_founder(target) OR EXISTS(SELECT 1 FROM ranks WHERE id=rid AND system_key='founder')) AND NOT public.is_founder(u) THEN RAISE EXCEPTION 'Founder permission required'; END IF;
IF target=u AND public.is_founder(u) THEN RAISE EXCEPTION 'You cannot remove or change your own Founder rank'; END IF;
SELECT rank_id INTO old_rank FROM user_roles WHERE user_id=target;
IF input->>'action'='permissions' THEN
INSERT INTO permission_overrides(user_id,permission,allowed) VALUES(target,input->>'permission',(input->>'allowed')::boolean) ON CONFLICT(user_id,permission) DO UPDATE SET allowed=EXCLUDED.allowed;
ELSIF rid IS NULL THEN DELETE FROM user_roles WHERE user_id=target;
ELSE INSERT INTO user_roles(user_id,rank_id) VALUES(target,rid) ON CONFLICT(user_id) DO UPDATE SET rank_id=EXCLUDED.rank_id; END IF;
INSERT INTO audit_logs(actor_id,action,target_id,details) VALUES(u,'staff.'||COALESCE(input->>'action','rank'),target,jsonb_build_object('previous_rank',old_rank,'rank',rid,'permission',input->>'permission'));
END $$;
CREATE FUNCTION public.manage_rank(input jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE u uuid:=auth.uid(); target uuid:=(input->>'id')::uuid; result uuid; perms text[]; BEGIN
IF u IS NULL OR NOT public.is_founder(u) THEN RAISE EXCEPTION 'Founder permission required'; END IF;
IF EXISTS(SELECT 1 FROM ranks WHERE id=target AND system_key='founder') THEN RAISE EXCEPTION 'The Founder rank is protected'; END IF;
SELECT COALESCE(array_agg(value),'{}') INTO perms FROM jsonb_array_elements_text(COALESCE(input->'permissions','[]'));
IF '*'=ANY(perms) THEN RAISE EXCEPTION 'Wildcard permissions are reserved for Founder'; END IF;
IF target IS NULL THEN INSERT INTO ranks(name,color,weight,permissions) VALUES(input->>'name',COALESCE(input->>'color','violet'),COALESCE((input->>'weight')::integer,0),perms) RETURNING id INTO result;
ELSE UPDATE ranks SET name=input->>'name',color=COALESCE(input->>'color',color),permissions=perms,weight=COALESCE((input->>'weight')::integer,weight) WHERE id=target RETURNING id INTO result; END IF;
INSERT INTO audit_logs(actor_id,action,target_id) VALUES(u,'rank.save',result); RETURN result; END $$;
CREATE FUNCTION public.read_notification(target uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN UPDATE records SET status='Read' WHERE id=target AND kind='notifications' AND owner_id=auth.uid(); END $$;
REVOKE ALL ON FUNCTION public.manage_record(jsonb),public.send_message(uuid,text,boolean),public.manage_staff(jsonb),public.manage_rank(jsonb),public.read_notification(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.manage_record(jsonb),public.send_message(uuid,text,boolean),public.manage_staff(jsonb),public.manage_rank(jsonb),public.read_notification(uuid) TO authenticated;
INSERT INTO public.records(kind,title,category,status,body,position) VALUES ('rules','Respect every player','Community','Published','Treat players and staff with respect. Harassment, discrimination and hate speech are not tolerated.',1),('rules','Keep the game fair','Gameplay','Published','Do not use cheats, exploits, unauthorized clients or automation that provides an unfair advantage.',2),('rules','Protect your account','Security','Published','Never share your password or account credentials. Staff will never ask for your Minecraft or Microsoft password.',3),('announcements','Welcome to VOID CRAFT','Community','Published','A new chapter begins. Welcome to the home of our community and staff team.',1),('settings','Application questions','Applications','Active','',0);
UPDATE public.records SET payload='{"questions":["Why do you want to join the VOID CRAFT staff team?","What experience do you have moderating Minecraft communities?","How many hours per week can you contribute?"]}' WHERE kind='settings' AND title='Application questions';