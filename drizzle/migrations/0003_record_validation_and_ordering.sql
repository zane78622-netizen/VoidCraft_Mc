CREATE FUNCTION public.validate_management_record() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF length(trim(NEW.title))=0 OR length(NEW.body)>10000 THEN RAISE EXCEPTION 'Invalid content'; END IF;
IF NEW.assigned_to IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=NEW.assigned_to) THEN RAISE EXCEPTION 'Assign tickets to a staff member'; END IF;
IF NEW.kind='tickets' AND (NEW.category NOT IN ('Technical Support','Complaints','Player Reports','Unban Requests','General Questions','Other Issues') OR NEW.status NOT IN ('Open','In progress','Closed')) THEN RAISE EXCEPTION 'Invalid ticket category or status'; END IF;
IF NEW.kind='applications' AND NEW.status NOT IN ('Pending','Accepted','Rejected') THEN RAISE EXCEPTION 'Invalid application status'; END IF;
IF NEW.kind='applications' AND TG_OP='INSERT' AND (length(trim(NEW.body))=0 OR NOT NEW.payload ? 'answers') THEN RAISE EXCEPTION 'Complete the application questions'; END IF;
IF NEW.kind='punishments' AND (COALESCE(NEW.payload->>'player','') !~ '^[A-Za-z0-9_]{3,16}$' OR length(COALESCE(NEW.payload->>'duration',''))=0) THEN RAISE EXCEPTION 'Provide a valid player and duration'; END IF;
RETURN NEW; END $$;
CREATE TRIGGER validate_management_record BEFORE INSERT OR UPDATE ON public.records FOR EACH ROW EXECUTE FUNCTION public.validate_management_record();
CREATE FUNCTION public.move_record(target uuid,direction integer) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r records; neighbor records; BEGIN
SELECT * INTO r FROM records WHERE id=target FOR UPDATE;
IF auth.uid() IS NULL OR NOT FOUND OR NOT public.can_manage(auth.uid(),r.kind) OR r.kind NOT IN ('rules','announcements') THEN RAISE EXCEPTION 'Permission denied'; END IF;
IF direction NOT IN (-1,1) THEN RAISE EXCEPTION 'Invalid direction'; END IF;
WITH ordered AS (SELECT id,row_number() OVER (ORDER BY position,created_at DESC,id) AS n FROM records WHERE kind=r.kind) UPDATE records SET position=ordered.n FROM ordered WHERE records.id=ordered.id;
SELECT * INTO r FROM records WHERE id=target;
SELECT * INTO neighbor FROM records WHERE kind=r.kind AND position=r.position+direction FOR UPDATE;
IF FOUND THEN UPDATE records SET position=neighbor.position,updated_at=now() WHERE id=r.id; UPDATE records SET position=r.position,updated_at=now() WHERE id=neighbor.id; INSERT INTO audit_logs(actor_id,action,target_id) VALUES(auth.uid(),r.kind||'.reorder',r.id); END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.move_record(uuid,integer) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.move_record(uuid,integer) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_management_record() FROM PUBLIC,anon,authenticated;
DROP POLICY private_records ON public.records;
CREATE POLICY private_records ON public.records FOR SELECT TO authenticated USING((owner_id=auth.uid() AND kind IN ('tickets','applications','notifications')) OR public.can_manage(auth.uid(),kind));