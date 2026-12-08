-- Catalog administration (2026-12-07)
-- Admin profile access, product-image storage bucket, customer directory.

-- Admins can read all profiles and promote/demote other admins
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update profiles" ON public.profiles
  FOR UPDATE USING (public.is_admin());

-- Product image bucket (public read, admin write)
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Product images are publicly readable" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Admins manage product images" ON storage.objects
  FOR ALL
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

-- Customer directory for the admin dashboard. SECURITY DEFINER so it can read
-- auth.users; gated internally on is_admin() so non-admins get empty rows.
CREATE OR REPLACE FUNCTION public.list_customers()
RETURNS TABLE (
  id uuid,
  full_name text,
  phone text,
  email text,
  is_admin boolean,
  order_count bigint,
  total_spent numeric,
  joined_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    p.id,
    p.full_name,
    p.phone,
    u.email,
    p.is_admin,
    COUNT(o.id)::bigint AS order_count,
    COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total ELSE 0 END), 0)::numeric AS total_spent,
    u.created_at AS joined_at
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  LEFT JOIN public.orders o ON o.user_id = p.id
  WHERE public.is_admin()
  GROUP BY p.id, p.full_name, p.phone, u.email, p.is_admin, u.created_at
  ORDER BY u.created_at DESC;
$$;

REVOKE ALL ON FUNCTION public.list_customers() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_customers() TO authenticated;
