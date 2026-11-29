CREATE OR REPLACE FUNCTION public.provision_verified_founder()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Auto-confirmed email is not proof of mailbox ownership.
  -- Keep the private invitation for separately verified, privileged provisioning.
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.provision_verified_founder() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.provision_verified_founder() TO service_role;
COMMENT ON FUNCTION public.provision_verified_founder() IS 'Automatic Founder provisioning paused: signup auto-confirmation is not independent email verification.';