CREATE OR REPLACE FUNCTION public.restrict_signup_to_owner()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(coalesce(NEW.email, '')) <> 'keerthanaishwarya481@gmail.com' THEN
    RAISE EXCEPTION 'Sign-ups are restricted';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER before_auth_user_created_restrict BEFORE INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.restrict_signup_to_owner();