ALTER POLICY role_read ON public.user_roles
  USING (
    user_id = (SELECT auth.uid())
    OR public.can_manage((SELECT auth.uid()), 'staff')
  );

DO $$
DECLARE policy_expression text;
BEGIN
  SELECT pg_get_expr(polqual, polrelid) INTO policy_expression
  FROM pg_policy
  WHERE polrelid = 'public.user_roles'::regclass AND polname = 'role_read';
  IF policy_expression IS NULL
     OR policy_expression = 'true'
     OR position('user_id' IN policy_expression) = 0
     OR position('auth.uid()' IN policy_expression) = 0
     OR position('can_manage' IN policy_expression) = 0
     OR position('staff' IN policy_expression) = 0 THEN
    RAISE EXCEPTION 'Staff role read policy must enforce ownership or staff-management permission';
  END IF;
END $$;