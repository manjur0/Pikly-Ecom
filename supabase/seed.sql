-- Pikly E-Commerce Idempotent Seed Data
-- Run via `supabase db reset` or after applying migrations.

-- 1. Categories
INSERT INTO public.categories (name, slug, sort_order, is_active)
VALUES
  ('Men''s', 'mens', 1, true),
  ('Women''s', 'womens', 2, true),
  ('Children''s', 'childrens', 3, true)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;

-- 2. Products (20 items across Men's, Women's, Children's — BDT pricing)
WITH cat AS (
  SELECT id, slug FROM public.categories
),
seed_products (
  name,
  slug,
  category_slug,
  description,
  material,
  care,
  warranty,
  price,
  compare_price,
  badge
) AS (
  VALUES
    -- Men's (7)
    ('Relaxed Linen Overshirt', 'relaxed-linen-overshirt', 'mens', 'Breathable pure linen overshirt tailored for Dhaka weather with clean concealed buttons.', '100% European Flax Linen', 'Cold gentle wash, hang dry in shade', '7-day easy size exchange', 2850.00, 3200.00, 'New'),
    ('Heavyweight Boxy Tee', 'heavyweight-boxy-tee', 'mens', '260 GSM combed cotton jersey tee with a structured drop-shoulder silhouette.', '100% Combed Ring-Spun Cotton (260 GSM)', 'Machine wash cold inside out', '7-day easy size exchange', 1150.00, NULL, 'Best seller'),
    ('Pleated Wide Chino', 'pleated-wide-chino', 'mens', 'Double-pleated relaxed trouser crafted from peached cotton twill for all-day movement.', '98% Cotton, 2% Elastane Twill', 'Cold wash, warm iron', '7-day easy size exchange', 2650.00, 2950.00, 'New'),
    ('Everyday Oxford Shirt', 'everyday-oxford-shirt', 'mens', 'Crisp brushed Oxford cloth button-down cut for effortless office-to-evening styling.', '100% Organic Cotton Oxford', 'Machine wash cold, tumble dry low', '7-day easy size exchange', 2250.00, NULL, 'Best seller'),
    ('Merino Knit Polo', 'merino-knit-polo', 'mens', 'Fine-gauge breathable knit polo with open Johnny collar and ribbed cuffs.', '70% Cotton, 30% Fine Merino', 'Hand wash cold, dry flat', '7-day easy size exchange', 2450.00, NULL, NULL),
    ('Minimalist Cargo Pant', 'minimalist-cargo-pant', 'mens', 'Clean-cut utility pant with flush bellows pockets and articulated knees.', '100% Cotton Ripstop', 'Machine wash cold', '7-day easy size exchange', 2950.00, 3400.00, NULL),
    ('Structured Trench Jacket', 'structured-trench-jacket', 'mens', 'Lightweight water-repellent mac coat with matte horn buttons and storm welt.', '100% Water-Repellent Cotton Gabardine', 'Dry clean recommended', '7-day easy size exchange', 4850.00, 5400.00, 'New'),

    -- Women's (7)
    ('Draped Poplin Shirt Dress', 'draped-poplin-shirt-dress', 'womens', 'Architectural midi shirt dress with detachable waist tie and side seam pockets.', '100% Crisp Cotton Poplin', 'Cold gentle wash, steam press', '7-day easy size exchange', 3250.00, 3650.00, 'New'),
    ('Tailored Linen Blazer', 'tailored-linen-blazer', 'womens', 'Unlined single-breasted blazer designed for effortless layering in warm climates.', '100% Breathable Linen', 'Dry clean or gentle cold hand wash', '7-day easy size exchange', 4250.00, NULL, 'Best seller'),
    ('High-Rise Wide Trouser', 'high-rise-wide-trouser', 'womens', 'Fluid wide-leg trouser with sharp front pleats and an invisible side zip.', '65% Tencel Lyocell, 35% Linen', 'Machine wash delicate cold', '7-day easy size exchange', 2750.00, 3100.00, 'Best seller'),
    ('Ribbed Sculpt Tank', 'ribbed-sculpt-tank', 'womens', 'Double-lined high-neck cotton rib tank that holds its shape wash after wash.', '95% Supima Cotton, 5% Elastane', 'Machine wash cold', '7-day easy size exchange', 990.00, NULL, NULL),
    ('Soft Modal Co-ord Set', 'soft-modal-co-ord-set', 'womens', 'Relaxed longline tunic and straight lounge trouser in silky breathable modal.', '92% Modal, 8% Spandex', 'Gentle cold wash, dry flat', '7-day easy size exchange', 3450.00, 3900.00, 'New'),
    ('Pleated Midi Skirt', 'pleated-midi-skirt', 'womens', 'Sunburst-pleated A-line skirt with comfortable elasticated back waistband.', '100% Recycled Satin Crepe', 'Hand wash cold, do not wring', '7-day easy size exchange', 2350.00, NULL, NULL),
    ('Cropped Cotton Cardigan', 'cropped-cotton-cardigan', 'womens', 'Soft-touch fisherman rib cardigan with natural corozo nut buttons.', '100% Combed Cotton Knit', 'Cold gentle wash, dry flat', '7-day easy size exchange', 2550.00, NULL, 'Best seller'),

    -- Children's (6)
    ('Junior Cotton Polo Tee', 'junior-cotton-polo-tee', 'childrens', 'Soft pique cotton polo designed for active play and breathable comfort.', '100% Organic Pique Cotton', 'Machine wash warm', '7-day easy size exchange', 950.00, NULL, 'New'),
    ('Kids Chambray Dungaree', 'kids-chambray-dungaree', 'childrens', 'Adjustable-strap chambray overalls with reinforced knees and snap gusset.', '100% Cotton Chambray', 'Machine wash cold', '7-day easy size exchange', 1650.00, 1850.00, 'Best seller'),
    ('Junior Fleece Hoodie', 'junior-fleece-hoodie', 'childrens', 'Loopback French terry pullover hoodie with zero-itch brushed interior.', '100% Cotton French Terry', 'Machine wash cold', '7-day easy size exchange', 1550.00, NULL, NULL),
    ('Kids Linen Kurta Shirt', 'kids-linen-kurta-shirt', 'childrens', 'Mandarin-collar cotton-linen blend shirt ideal for festive and family gatherings.', '55% Linen, 45% Cotton', 'Gentle cold wash', '7-day easy size exchange', 1350.00, 1550.00, 'New'),
    ('Junior Drawstring Jogger', 'junior-drawstring-jogger', 'childrens', 'Tapered cotton twill jogger with soft rib ankles and functional side pockets.', '98% Cotton, 2% Elastane', 'Machine wash cold', '7-day easy size exchange', 1250.00, NULL, NULL),
    ('Kids Poplin Tiered Dress', 'kids-poplin-tiered-dress', 'childrens', 'Airy sleeveless tiered cotton dress with breathable cotton voile lining.', '100% Soft Cotton Poplin', 'Machine wash gentle cold', '7-day easy size exchange', 1450.00, NULL, 'Best seller')
)
INSERT INTO public.products (
  name,
  slug,
  category_id,
  description,
  material,
  care,
  warranty,
  price,
  compare_price,
  badge,
  status
)
SELECT
  sp.name,
  sp.slug,
  cat.id,
  sp.description,
  sp.material,
  sp.care,
  sp.warranty,
  sp.price,
  sp.compare_price,
  sp.badge,
  'published'::public.product_status
FROM seed_products sp
JOIN cat ON cat.slug = sp.category_slug
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  category_id = EXCLUDED.category_id,
  description = EXCLUDED.description,
  material = EXCLUDED.material,
  care = EXCLUDED.care,
  warranty = EXCLUDED.warranty,
  price = EXCLUDED.price,
  compare_price = EXCLUDED.compare_price,
  badge = EXCLUDED.badge,
  status = EXCLUDED.status;

-- 3. Product Variants (S/M/L × Charcoal & Sand for every seeded product)
INSERT INTO public.product_variants (product_id, size, color, sku, stock)
SELECT
  p.id,
  s.size,
  c.color,
  UPPER(REPLACE(p.slug, '-', '')) || '-' || UPPER(s.size) || '-' || UPPER(LEFT(c.color, 3)),
  CASE
    WHEN s.size = 'M' AND c.color = 'Charcoal' THEN 18
    WHEN s.size = 'L' AND c.color = 'Sand' THEN 4
    ELSE 12
  END
FROM public.products p
CROSS JOIN (VALUES ('S'), ('M'), ('L')) AS s(size)
CROSS JOIN (VALUES ('Charcoal'), ('Sand')) AS c(color)
ON CONFLICT (sku) DO NOTHING;

-- 4. Product Images (2 placeholder angles per seeded product)
INSERT INTO public.product_images (product_id, path, alt, color, sort_order)
SELECT p.id, '/images/placeholders/' || p.slug || '-1.jpg', p.name || ' front view', 'Charcoal', 0
FROM public.products p
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id AND pi.sort_order = 0
);

INSERT INTO public.product_images (product_id, path, alt, color, sort_order)
SELECT p.id, '/images/placeholders/' || p.slug || '-2.jpg', p.name || ' detail view', 'Sand', 1
FROM public.products p
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id AND pi.sort_order = 1
);

-- 5. Shipping Zones (BDT)
INSERT INTO public.shipping_zones (name, districts, fee, is_active)
VALUES
  ('Inside Dhaka', ARRAY['Dhaka'], 80.00, true),
  ('Outside Dhaka', ARRAY['Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Gazipur', 'Narayanganj'], 150.00, true)
ON CONFLICT (name) DO UPDATE
SET
  districts = EXCLUDED.districts,
  fee = EXCLUDED.fee,
  is_active = EXCLUDED.is_active;

-- 6. Sample Coupon
INSERT INTO public.coupons (code, type, value, min_total, is_active)
VALUES
  ('PIKLY10', 'percentage', 10.00, 1500.00, true)
ON CONFLICT (code) DO NOTHING;

-- 7. Site Content
INSERT INTO public.site_content (key, value)
VALUES
  (
    'announcement_bar',
    '{"text": "New Season Drop · Free delivery inside Dhaka on orders over ৳3,000", "enabled": true}'::jsonb
  ),
  (
    'hero',
    '{"tag": "New Collection · 2026", "title": "Everyday essentials, refined.", "subtitle": "Minimalist silhouettes tailored for effortless daily wear across Bangladesh.", "primaryCta": {"label": "Shop all items", "href": "/shop"}, "secondaryCta": {"label": "Explore collections", "href": "/shop?sort=popular"}}'::jsonb
  ),
  (
    'contact',
    '{"email": "hello@pikly.com.bd", "phone": "+880 1700-000000", "address": "House 14, Road 11, Banani, Dhaka 1213"}'::jsonb
  )
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value;

-- 8. Settings
INSERT INTO public.settings (key, value, is_public)
VALUES
  ('store', '{"name": "Pikly", "currency": "BDT", "currency_symbol": "৳", "cod_enabled": true, "sslcommerz_enabled": false, "bkash_enabled": false}'::jsonb, true),
  ('courier', '{"steadfast_enabled": false, "pathao_enabled": false, "manual_enabled": true}'::jsonb, false)
ON CONFLICT (key) DO UPDATE
SET
  value = EXCLUDED.value,
  is_public = EXCLUDED.is_public;

-- 9. Blog Posts (3 published editorial posts)
INSERT INTO public.blog_posts (title, slug, type, read_minutes, status, published_at, content)
VALUES
  (
    'The Case for Heavyweight Cotton in Tropical Weather',
    'heavyweight-cotton-tropical-weather',
    'Materials',
    4,
    'published',
    now() - interval '10 days',
    '{"excerpt": "Why open-weave combed cotton breathes better while keeping a crisp boxy drape.", "body": "Structured silhouettes do not have to feel heavy. Our 260 GSM combed cotton jersey uses an airy knit tension tailored for humid days."}'::jsonb
  ),
  (
    'Building a 7-Piece Minimalist Wardrobe',
    'building-a-7-piece-minimalist-wardrobe',
    'Styling',
    5,
    'published',
    now() - interval '5 days',
    '{"excerpt": "Neutral tones, modular layers, and versatile trousers that cover every day of the week.", "body": "Start with two crisp overshirts, two heavyweight tees, and two wide-leg trousers in charcoal and sand."}'::jsonb
  ),
  (
    'Caring for Pure Flax Linen Garments',
    'caring-for-pure-flax-linen',
    'Care Guide',
    3,
    'published',
    now() - interval '2 days',
    '{"excerpt": "Simple wash and air-dry habits that keep linen softer with every season.", "body": "Wash linen in cool water with mild detergent and hang dry in shade to preserve natural fibers."}'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;
