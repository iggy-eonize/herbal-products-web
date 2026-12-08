-- Admin access control (2026-12-07)
-- Replaces the name-based "%admin%" ILIKE checks (which any customer could
-- satisfy by putting "admin" in their full_name) with an explicit flag.

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT is_admin FROM public.profiles WHERE id = auth.uid()), FALSE);
$$;

-- Orders: view / update restricted to flagged admins
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders" ON public.orders
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update all orders" ON public.orders;
CREATE POLICY "Admins can update all orders" ON public.orders
  FOR UPDATE USING (public.is_admin());

-- Products: write access restricted to flagged admins
DROP POLICY IF EXISTS "Products are editable by admins" ON public.products;
CREATE POLICY "Products are editable by admins" ON public.products
  FOR ALL USING (public.is_admin());
