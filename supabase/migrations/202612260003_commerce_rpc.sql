-- Pikly Phase 3 Commerce RPCs
-- Atomic Cash-on-Delivery order placement with row-level stock locking,
-- strictly server-computed BDT totals, coupon validation, and restock on cancel.

CREATE OR REPLACE FUNCTION public.place_order_cod(
  p_user_id uuid,
  p_contact jsonb,
  p_address jsonb,
  p_items jsonb,
  p_coupon_code text DEFAULT NULL,
  p_shipping_zone_id uuid DEFAULT NULL
)
RETURNS TABLE (
  order_id uuid,
  order_no text,
  subtotal numeric(12,2),
  discount numeric(12,2),
  shipping numeric(12,2),
  total numeric(12,2)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_order_no text;
  v_subtotal numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_shipping numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_coupon record;
  v_coupon_id uuid := NULL;
  v_item record;
  v_variant record;
  v_unit_price numeric(12,2);
  v_district text;
  v_zone record;
  v_attempt int := 0;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty.';
  END IF;

  -- Lock requested variants in deterministic UUID order to prevent deadlocks
  -- and race conditions on the last remaining unit in stock.
  FOR v_item IN
    SELECT
      (elem ->> 'variant_id')::uuid AS variant_id,
      SUM((elem ->> 'qty')::int) AS qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem ->> 'variant_id')::uuid
    ORDER BY (elem ->> 'variant_id')::uuid
  LOOP
    IF v_item.qty IS NULL OR v_item.qty <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be at least 1.';
    END IF;

    SELECT
      pv.id,
      pv.product_id,
      pv.size,
      pv.color,
      pv.price_override,
      pv.stock,
      p.name AS product_name,
      p.price AS product_price,
      p.status AS product_status
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = v_item.variant_id
    FOR UPDATE OF pv;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Selected product variant does not exist.';
    END IF;

    IF v_variant.product_status <> 'published' THEN
      RAISE EXCEPTION 'Product "%" is no longer available.', v_variant.product_name;
    END IF;

    IF v_variant.stock < v_item.qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%s" (%s / %s). Only %s remaining.',
        v_variant.product_name, v_variant.color, v_variant.size, v_variant.stock;
    END IF;

    v_unit_price := COALESCE(v_variant.price_override, v_variant.product_price);
    v_subtotal := v_subtotal + (v_unit_price * v_item.qty);
  END LOOP;

  -- Server-side coupon validation (lock coupon row if provided)
  IF p_coupon_code IS NOT NULL AND btrim(p_coupon_code) <> '' THEN
    SELECT *
    INTO v_coupon
    FROM public.coupons
    WHERE UPPER(code) = UPPER(btrim(p_coupon_code))
      AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Invalid or inactive coupon code.';
    END IF;

    IF v_coupon.starts_at IS NOT NULL AND now() < v_coupon.starts_at THEN
      RAISE EXCEPTION 'This coupon is not active yet.';
    END IF;

    IF v_coupon.ends_at IS NOT NULL AND now() > v_coupon.ends_at THEN
      RAISE EXCEPTION 'This coupon has expired.';
    END IF;

    IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
      RAISE EXCEPTION 'This coupon has reached its usage limit.';
    END IF;

    IF v_subtotal < v_coupon.min_total THEN
      RAISE EXCEPTION 'Minimum order of ৳%s required for this coupon.', v_coupon.min_total;
    END IF;

    IF v_coupon.type = 'percentage' THEN
      v_discount := ROUND((v_subtotal * v_coupon.value) / 100.0, 2);
    ELSE
      v_discount := v_coupon.value;
    END IF;

    v_discount := LEAST(v_discount, v_subtotal);
    v_coupon_id := v_coupon.id;
  END IF;

  -- Server-side shipping fee calculation from shipping_zones
  v_district := COALESCE(p_address ->> 'district', '');

  IF p_shipping_zone_id IS NOT NULL THEN
    SELECT fee INTO v_shipping
    FROM public.shipping_zones
    WHERE id = p_shipping_zone_id AND is_active = true;
  END IF;

  IF NOT FOUND OR v_shipping IS NULL THEN
    SELECT fee INTO v_shipping
    FROM public.shipping_zones
    WHERE is_active = true
      AND v_district = ANY(districts)
    ORDER BY fee ASC
    LIMIT 1;
  END IF;

  IF v_shipping IS NULL THEN
    SELECT fee INTO v_shipping
    FROM public.shipping_zones
    WHERE is_active = true
    ORDER BY fee DESC
    LIMIT 1;
  END IF;

  v_shipping := COALESCE(v_shipping, 150.00);
  v_total := GREATEST(v_subtotal - v_discount + v_shipping, 0);

  -- Generate unique order number PKL-YYYYMMDD-XXXX
  LOOP
    v_attempt := v_attempt + 1;
    v_order_no := 'PKL-' || to_char(now(), 'YYYYMMDD') || '-' ||
      upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 4));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.orders o WHERE o.order_no = v_order_no) OR v_attempt >= 10;
  END LOOP;

  INSERT INTO public.orders (
    order_no,
    user_id,
    contact,
    address,
    subtotal,
    discount,
    shipping,
    total,
    status,
    payment_status,
    coupon_id
  )
  VALUES (
    v_order_no,
    p_user_id,
    p_contact,
    p_address,
    v_subtotal,
    v_discount,
    v_shipping,
    v_total,
    'pending',
    'unpaid',
    v_coupon_id
  )
  RETURNING id INTO v_order_id;

  -- Insert order items, decrement stock, and log inventory movements
  FOR v_item IN
    SELECT
      (elem ->> 'variant_id')::uuid AS variant_id,
      SUM((elem ->> 'qty')::int) AS qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem ->> 'variant_id')::uuid
    ORDER BY (elem ->> 'variant_id')::uuid
  LOOP
    SELECT
      pv.id,
      pv.size,
      pv.color,
      pv.price_override,
      p.name AS product_name,
      p.price AS product_price
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = v_item.variant_id;

    v_unit_price := COALESCE(v_variant.price_override, v_variant.product_price);

    INSERT INTO public.order_items (
      order_id,
      variant_id,
      name,
      size,
      color,
      unit_price,
      qty
    )
    VALUES (
      v_order_id,
      v_variant.id,
      v_variant.product_name,
      v_variant.size,
      v_variant.color,
      v_unit_price,
      v_item.qty
    );

    UPDATE public.product_variants
    SET stock = stock - v_item.qty
    WHERE id = v_variant.id;

    INSERT INTO public.inventory_movements (
      variant_id,
      change,
      reason,
      order_id,
      actor_id
    )
    VALUES (
      v_variant.id,
      -v_item.qty,
      'order_placed',
      v_order_id,
      p_user_id
    );
  END LOOP;

  -- Increment coupon usage
  IF v_coupon_id IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE id = v_coupon_id;
  END IF;

  -- Record initial Cash on Delivery payment row & order timeline event
  INSERT INTO public.payments (
    order_id,
    provider,
    transaction_id,
    amount,
    status,
    raw
  )
  VALUES (
    v_order_id,
    'cod',
    'COD-' || v_order_no,
    v_total,
    'unpaid',
    jsonb_build_object('method', 'cash_on_delivery')
  );

  INSERT INTO public.order_events (
    order_id,
    status,
    note,
    actor_id
  )
  VALUES (
    v_order_id,
    'pending',
    'Order placed via Cash on Delivery.',
    p_user_id
  );

  -- Clear signed-in user's persisted cart items
  IF p_user_id IS NOT NULL THEN
    DELETE FROM public.cart_items ci
    USING public.carts c
    WHERE ci.cart_id = c.id
      AND c.user_id = p_user_id;
  END IF;

  RETURN QUERY
  SELECT v_order_id, v_order_no, v_subtotal, v_discount, v_shipping, v_total;
END;
$$;

-- Restrict RPC execution to service_role (Next.js server action only)
REVOKE ALL ON FUNCTION public.place_order_cod(uuid, jsonb, jsonb, jsonb, text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.place_order_cod(uuid, jsonb, jsonb, jsonb, text, uuid) FROM anon;
REVOKE ALL ON FUNCTION public.place_order_cod(uuid, jsonb, jsonb, jsonb, text, uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.place_order_cod(uuid, jsonb, jsonb, jsonb, text, uuid) TO service_role;

-- Atomic order cancellation & stock restoration (staff/admin or server action before shipped)
CREATE OR REPLACE FUNCTION public.cancel_order_with_restock(
  p_order_id uuid,
  p_actor_id uuid,
  p_note text DEFAULT 'Order cancelled'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order record;
  v_oi record;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.status IN ('shipped', 'delivered', 'cancelled', 'returned') THEN
    RAISE EXCEPTION 'Order cannot be cancelled from status "%".', v_order.status;
  END IF;

  FOR v_oi IN
    SELECT variant_id, qty
    FROM public.order_items
    WHERE order_id = p_order_id AND variant_id IS NOT NULL
    ORDER BY variant_id
  LOOP
    UPDATE public.product_variants
    SET stock = stock + v_oi.qty
    WHERE id = v_oi.variant_id;

    INSERT INTO public.inventory_movements (
      variant_id,
      change,
      reason,
      order_id,
      actor_id
    )
    VALUES (
      v_oi.variant_id,
      v_oi.qty,
      'order_cancelled',
      p_order_id,
      p_actor_id
    );
  END LOOP;

  UPDATE public.orders
  SET status = 'cancelled'
  WHERE id = p_order_id;

  INSERT INTO public.order_events (order_id, status, note, actor_id)
  VALUES (p_order_id, 'cancelled', COALESCE(p_note, 'Order cancelled'), p_actor_id);
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_order_with_restock(uuid, uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cancel_order_with_restock(uuid, uuid, text) FROM anon;
REVOKE ALL ON FUNCTION public.cancel_order_with_restock(uuid, uuid, text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_order_with_restock(uuid, uuid, text) TO service_role;
