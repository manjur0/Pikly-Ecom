-- Pikly E-Commerce Row Level Security & Storage Policies

-- Helper role-check functions (SECURITY DEFINER avoids recursive RLS on profiles)
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = auth.uid()
      AND role IN ('staff', 'admin')
      AND is_blocked = false
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = auth.uid()
      AND role = 'admin'
      AND is_blocked = false
  );
$$;

-- Prevent non-admin users from escalating role or unblocking themselves
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.is_blocked IS DISTINCT FROM OLD.is_blocked) THEN
    IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only administrators may modify role or block status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER guard_profile_privilege_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- Enable RLS on EVERY table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. profiles: owner & staff can read; owner can update safe fields; admin can update all
CREATE POLICY "profiles_select_owner_or_staff"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE POLICY "profiles_insert_owner"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "profiles_update_owner_or_admin"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- 2. addresses: owner & staff can read; owner manages own addresses
CREATE POLICY "addresses_select_owner_or_staff"
  ON public.addresses FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE POLICY "addresses_insert_owner"
  ON public.addresses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "addresses_update_owner"
  ON public.addresses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "addresses_delete_owner"
  ON public.addresses FOR DELETE
  USING (auth.uid() = user_id);

-- 3. categories: active categories public read; staff/admin manage
CREATE POLICY "categories_select_public_or_staff"
  ON public.categories FOR SELECT
  USING (is_active = true OR public.is_staff());

CREATE POLICY "categories_write_staff"
  ON public.categories FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 4. products: published public read; staff/admin manage
CREATE POLICY "products_select_published_or_staff"
  ON public.products FOR SELECT
  USING (status = 'published' OR public.is_staff());

CREATE POLICY "products_write_staff"
  ON public.products FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 5. product_images: readable if parent product is published or staff; staff/admin manage
CREATE POLICY "product_images_select_published_or_staff"
  ON public.product_images FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'published'
    )
  );

CREATE POLICY "product_images_write_staff"
  ON public.product_images FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 6. product_variants: readable if parent product is published or staff; staff/admin manage
CREATE POLICY "product_variants_select_published_or_staff"
  ON public.product_variants FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'published'
    )
  );

CREATE POLICY "product_variants_write_staff"
  ON public.product_variants FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 7. inventory_movements: staff read & write
CREATE POLICY "inventory_movements_staff_all"
  ON public.inventory_movements FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 8. carts: owner & staff read; owner writes
CREATE POLICY "carts_select_owner_or_staff"
  ON public.carts FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE POLICY "carts_insert_owner"
  ON public.carts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "carts_update_owner"
  ON public.carts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "carts_delete_owner"
  ON public.carts FOR DELETE
  USING (auth.uid() = user_id);

-- 9. cart_items: owner (via cart) & staff read; owner writes
CREATE POLICY "cart_items_select_owner_or_staff"
  ON public.cart_items FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_id AND c.user_id = auth.uid()
    )
  );

CREATE POLICY "cart_items_write_owner"
  ON public.cart_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_id AND c.user_id = auth.uid()
    )
  );

-- 10. wishlists: owner & staff read; owner writes
CREATE POLICY "wishlists_select_owner_or_staff"
  ON public.wishlists FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE POLICY "wishlists_write_owner"
  ON public.wishlists FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 11. coupons: staff read; admin manage (server functions validate codes for checkout)
CREATE POLICY "coupons_select_staff"
  ON public.coupons FOR SELECT
  USING (public.is_staff());

CREATE POLICY "coupons_write_admin"
  ON public.coupons FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 12. orders: owner & staff read; staff/server write
CREATE POLICY "orders_select_owner_or_staff"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE POLICY "orders_write_staff"
  ON public.orders FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 13. order_items: owner (via order) & staff read; staff/server write
CREATE POLICY "order_items_select_owner_or_staff"
  ON public.order_items FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "order_items_write_staff"
  ON public.order_items FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 14. order_events: owner (via order) & staff read; staff/server write
CREATE POLICY "order_events_select_owner_or_staff"
  ON public.order_events FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "order_events_write_staff"
  ON public.order_events FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 15. payments: owner (via order) & staff read; staff/server write
CREATE POLICY "payments_select_owner_or_staff"
  ON public.payments FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "payments_write_staff"
  ON public.payments FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 16. shipments: owner (via order) & staff read; staff/server write
CREATE POLICY "shipments_select_owner_or_staff"
  ON public.shipments FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "shipments_write_staff"
  ON public.shipments FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 17. reviews: approved public read; owner & staff read own/all; verified delivered buyer insert; staff moderate
CREATE POLICY "reviews_select_approved_owner_or_staff"
  ON public.reviews FOR SELECT
  USING (status = 'approved' OR auth.uid() = user_id OR public.is_staff());

CREATE POLICY "reviews_insert_verified_buyer"
  ON public.reviews FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND order_item_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE oi.id = order_item_id
        AND o.user_id = auth.uid()
        AND o.status = 'delivered'
    )
  );

CREATE POLICY "reviews_update_staff"
  ON public.reviews FOR UPDATE
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "reviews_delete_staff"
  ON public.reviews FOR DELETE
  USING (public.is_staff());

-- 18. return_requests: owner & staff read; owner may insert for own delivered order_item; staff write
CREATE POLICY "return_requests_select_owner_or_staff"
  ON public.return_requests FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE POLICY "return_requests_insert_owner_delivered"
  ON public.return_requests FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE oi.id = order_item_id
        AND o.user_id = auth.uid()
        AND o.status = 'delivered'
    )
  );

CREATE POLICY "return_requests_write_staff"
  ON public.return_requests FOR UPDATE
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 19. blog_posts: published public read; staff/admin manage
CREATE POLICY "blog_posts_select_published_or_staff"
  ON public.blog_posts FOR SELECT
  USING (status = 'published' OR public.is_staff());

CREATE POLICY "blog_posts_write_staff"
  ON public.blog_posts FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 20. contact_messages: anyone can submit; staff/admin read & update
CREATE POLICY "contact_messages_insert_public"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "contact_messages_select_staff"
  ON public.contact_messages FOR SELECT
  USING (public.is_staff());

CREATE POLICY "contact_messages_update_staff"
  ON public.contact_messages FOR UPDATE
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 21. newsletter_subscribers: anyone can subscribe; admin/staff manage
CREATE POLICY "newsletter_subscribers_insert_public"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (true);

CREATE POLICY "newsletter_subscribers_select_admin_or_staff"
  ON public.newsletter_subscribers FOR SELECT
  USING (public.is_staff());

CREATE POLICY "newsletter_subscribers_write_admin"
  ON public.newsletter_subscribers FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 22. site_content: public read; admin/staff manage
CREATE POLICY "site_content_select_public"
  ON public.site_content FOR SELECT
  USING (true);

CREATE POLICY "site_content_write_staff"
  ON public.site_content FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- 23. settings: public settings readable by all; secret settings admin-only
CREATE POLICY "settings_select_public_or_admin"
  ON public.settings FOR SELECT
  USING (is_public = true OR public.is_admin());

CREATE POLICY "settings_write_admin"
  ON public.settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 24. shipping_zones: active zones public read; admin manage
CREATE POLICY "shipping_zones_select_active_or_staff"
  ON public.shipping_zones FOR SELECT
  USING (is_active = true OR public.is_staff());

CREATE POLICY "shipping_zones_write_admin"
  ON public.shipping_zones FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 25. audit_logs: admin read; server/admin insert
CREATE POLICY "audit_logs_select_admin"
  ON public.audit_logs FOR SELECT
  USING (public.is_admin());

CREATE POLICY "audit_logs_insert_admin"
  ON public.audit_logs FOR INSERT
  WITH CHECK (public.is_admin());

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('products', 'products', true),
  ('content', 'content', true),
  ('avatars', 'avatars', true),
  ('reviews', 'reviews', true),
  ('returns', 'returns', false)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
CREATE POLICY "storage_public_read_assets"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('products', 'content', 'avatars', 'reviews'));

CREATE POLICY "storage_staff_manage_catalog_content"
  ON storage.objects FOR ALL
  USING (bucket_id IN ('products', 'content') AND public.is_staff())
  WITH CHECK (bucket_id IN ('products', 'content') AND public.is_staff());

CREATE POLICY "storage_user_upload_own_folder"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('avatars', 'reviews', 'returns')
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "storage_user_read_own_returns_or_staff"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'returns'
    AND (
      public.is_staff()
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );
