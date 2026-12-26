# Pikly ফুলস্ট্যাক ই-কমার্স PRD

Dec 24, 2026 · @Manjur-Jubayer

## সারসংক্ষেপ, লক্ষ্য ও স্কোপ

[Wearix](https://wearix.framer.website/) টেমপ্লেটের আদলে Pikly নামের ফ্যাশন ই-কমার্স বানানো হবে, যাতে থাকবে storefront, customer account, backend ও admin dashboard। লাইভ সাইটের প্রোডাক্ট পেজে cart বা size selector নেই, শুধু “Order Now” বাটন আছে। তাই commerce অংশের সবটাই নতুন করে ডিজাইন করা।

**লক্ষ্য**

- মূল সাইটের minimal, বড় ছবি-প্রধান লুক ও সেকশন বিন্যাস অনুসরণ করা
- Browse থেকে order পর্যন্ত সম্পূর্ণ কেনাকাটা, guest checkout সহ
- কোড না ধরে admin থেকেই প্রোডাক্ট, অর্ডার, কনটেন্ট ও অফার পরিচালনা

**ইউজার রোল**

| রোল | যা করতে পারবে |
| --- | --- |
| Guest | ব্রাউজ, cart, checkout, অর্ডার ট্র্যাক, contact, newsletter |
| Customer | Guest-এর সব, সাথে অর্ডার হিস্ট্রি, ঠিকানা, wishlist, review, return |
| Staff | অর্ডার, প্রোডাক্ট, inventory, মেসেজ পরিচালনা |
| Admin | সবকিছু, সাথে রিপোর্ট, সেটিংস ও staff রোল |

**স্কোপের বাইরে (v1):** multi-vendor, মোবাইল অ্যাপ, বহুভাষা, একাধিক গুদাম।

**ভিত্তি সিদ্ধান্ত:** UI ইংরেজিতে, মার্কেট বাংলাদেশ, currency BDT (৳)।

**ব্র্যান্ড ও অ্যাসেট:** Pikly-এর নিজস্ব লোগো, ছবি ও লেখা ব্যবহার হবে। Wearix একটি Framer টেমপ্লেট, তাই হুবহু ডিজাইন ব্যবহারের আগে এর লাইসেন্স যাচাই করুন।

## ডিজাইন সিস্টেম ও shadcn/ui ম্যাপিং

সব UI shadcn/ui-এর উপর তৈরি হবে, আর থিম নিয়ন্ত্রণ হবে CSS variables দিয়ে। নিচের মানগুলো স্ক্রিনশট দেখে আন্দাজ করা; build-এর সময় মিলিয়ে সূক্ষ্ম করতে হবে।

| Token | প্রস্তাবিত মান |
| --- | --- |
| Background / Foreground | #F8F8F8 / #000000 |
| Muted (সেকশন ব্যাকগ্রাউন্ড) | কার্ড ও form panel #EEEEEE; footer #000000 |
| Primary button | কালো ব্যাকগ্রাউন্ড, সাদা লেখা, pill আকৃতি |
| Radius | কার্ড 12px, input 8px, বাটন পূর্ণ গোল |
| Font | Heading: Ronzino, sans-serif; body: Inter (next/font) |
| Container | প্রায় 1152px; প্রোডাক্ট grid মোবাইলে 2, ডেস্কটপে 3 কলাম |

| UI অংশ | shadcn/ui কম্পোনেন্ট | কাস্টম কাজ |
| --- | --- | --- |
| Announcement bar | কিছু লাগবে না | CSS marquee |
| Header ও মোবাইল মেনু | Navigation Menu, Sheet, Button | scroll-এ sticky |
| Search | Command, Dialog | instant ফলাফল |
| Cart drawer | Sheet, Scroll Area, Separator | quantity stepper |
| Product card | Card, Badge, Aspect Ratio | hover-এ দ্বিতীয় ছবি |
| Category tab | Tabs | URL-এর সাথে sync |
| Filter ও sort | Sheet, Checkbox, Slider, Select | active filter chip |
| Gallery ও review slider | Carousel | thumbnail, zoom |
| Size ও color | Toggle Group | sold-out অবস্থা |
| প্রোডাক্ট তথ্য | Accordion |  |
| Form | Field, Input, Textarea, Select, Radio Group | react-hook-form + zod |
| Notification | Sonner, Alert Dialog |  |
| Dashboard | Sidebar, Table, Chart, Dropdown Menu, Breadcrumb | TanStack Table |
| Loading | Skeleton |  |

**Animation:** `motion` লাইব্রেরি দিয়ে scroll reveal, বাটন text roll ও ছবি hover zoom। `prefers-reduced-motion` থাকলে animation বন্ধ থাকবে।

### স্ক্রিনশট থেকে ভিজ্যুয়াল স্পেক

| অংশ | যেমন হবে |
| --- | --- |
| Announcement bar | কালো পট্টিতে ছোট সাদা লেখা, চলমান |
| Header | Home, Shop, Contact-এ hero ছবির উপর স্বচ্ছ, সাদা লেখা; Product পেজে হালকা ব্যাকগ্রাউন্ডে কালো লেখা |
| Hero label | দুই ভাগের pill (যেমন “Contact · Here to help you”) |
| Product card | ধূসর ব্যাকগ্রাউন্ডে ছবি; উপরে বামে New বা Best seller badge; নিচে নাম, দাম, কাটা দাম; ডানে দুটি গোল variant thumbnail |
| Community | বাঁকানো 3D perspective ছবির carousel (CSS transform + motion) |
| Footer | কালো; newsletter সারি, divider, চার কলাম, নিচে পুরো প্রস্থের বিশাল PIKLY wordmark |

**ফন্ট সেটআপ:** Ronzino ওপেন-সোর্স (OFL-1.1) ফন্ট, Regular, Medium ও Bold সহ ([Fontsource](https://fontsource.org/fonts/ronzino/about))। এটি `next/font/local` দিয়ে self-host হবে, আর Inter আসবে `next/font/google` থেকে। “Ronzino Placeholder” হলো Framer-এর fallback; Next.js নিজেই fallback তৈরি করে।

## টেক স্ট্যাক ও আর্কিটেকচার

একটিই Next.js অ্যাপে storefront, account ও admin থাকবে, আর Supabase হবে ডাটা ও auth লেয়ার।

![Diagram: All data writes go through the Next.js server (system architecture · 4 parts)](images/chart-36ccd4f31217afe2.png)

+ Browser · Storefront, account, admin
+ Next.js on Vercel (highlighted) · Server Components read, Server Actions write · Route Handlers receive payment callbacks
+ Supabase · Postgres with RLS · Auth, Storage, Realtime
+ External services · SSLCommerz, bKash · Resend email, courier API
+ Browser → Next.js on Vercel
+ Next.js on Vercel → Supabase
+ Next.js on Vercel ↔ External services

| স্তর | প্রযুক্তি |
| --- | --- |
| Framework | Next.js (সর্বশেষ stable, App Router), TypeScript strict |
| Styling | Tailwind CSS v4, shadcn/ui, lucide-react |
| Backend | Supabase Postgres, Auth, Storage, Realtime; `@supabase/ssr` |
| Form ও validation | react-hook-form, zod (client ও server একই schema) |
| State | Server data সার্ভারে; cart-এর জন্য Zustand; filter URL-এ |
| Table ও chart | TanStack Table, shadcn Chart (Recharts) |
| Editor | Tiptap (blog ও প্রোডাক্ট বর্ণনা) |
| Email | Resend, React Email |
| Test | Vitest, Playwright |
| Hosting | Vercel, Supabase Cloud |

## সাইটম্যাপ ও রাউট

রাউট চারটি group-এ ভাগ হবে: `(store)`, `(auth)`, `account`, `admin`।

| Group | Route | পেজ | Access |
| --- | --- | --- | --- |
| Store | `/` | Home | সবাই |
| Store | `/shop`, `/shop/[slug]` | Shop, Single product | সবাই |
| Store | `/search` | Search ফলাফল | সবাই |
| Store | `/cart`, `/checkout` | Cart, Checkout | সবাই |
| Store | `/order/success/[orderNo]`, `/order/failed` | অর্ডার ফলাফল | অর্ডারদাতা |
| Store | `/track-order` | অর্ডার নম্বর ও ফোন দিয়ে ট্র্যাক | সবাই |
| Store | `/about`, `/contact` | About, Contact | সবাই |
| Store | `/blog`, `/blog/[slug]` | Blog তালিকা ও পোস্ট | সবাই |
| Store | `/faq`, `/size-guide`, `/shipping`, `/returns`, `/privacy`, `/terms` | তথ্য ও নীতি | সবাই |
| Auth | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` | Authentication | Guest |
| Account | `/account` | Customer dashboard | Customer |
| Account | `/account/orders`, `/account/orders/[id]` | অর্ডার | Customer |
| Account | `/account/wishlist`, `/account/addresses`, `/account/reviews` | ব্যক্তিগত তালিকা | Customer |
| Account | `/account/returns`, `/account/profile`, `/account/security` | Return ও সেটিংস | Customer |
| Admin | `/admin` | Overview | Staff, Admin |
| Admin | `/admin/orders`, `/admin/products`, `/admin/inventory`, `/admin/categories` | মূল অপারেশন | Staff, Admin |
| Admin | `/admin/customers`, `/admin/reviews`, `/admin/returns`, `/admin/messages` | গ্রাহক সেবা | Staff, Admin |
| Admin | `/admin/coupons`, `/admin/content`, `/admin/blog`, `/admin/subscribers` | মার্কেটিং ও কনটেন্ট | Admin |
| Admin | `/admin/reports`, `/admin/settings`, `/admin/staff` | ব্যবস্থাপনা | Admin |
| System | `not-found`, `error` | 404 ও error | সবাই |

## Storefront পেজ স্পেসিফিকেশন

সেকশনের ক্রম লাইভ সাইট অনুযায়ী, আর কনটেন্ট আসবে database থেকে।

### Global layout

- চলমান announcement bar (যেমন “Black Friday sale 50% off”)
- Header: লোগো; Home, About, Shop, Blog, Contact; “Shop all items” বাটন; নতুন search, wishlist, account, cart আইকন
- Footer-এর আগে community ছবির 3D carousel: “See collections” ও “Contact us” বাটন সহ
- Footer: newsletter, ব্র্যান্ড পরিচিতি, Quick Links, social লিংক, ইমেইল, ফোন, ঠিকানা

### Home (`/`)

1. Hero: ট্যাগ, বড় heading, ছোট বর্ণনা, দুটি CTA, পুরো প্রস্থের ছবি; নিচে 7টি thumbnail দিয়ে ছবি বদল
2. New Arrivals: 3×3 grid-এ 9টি কার্ড; heading বামে, বাটন ডানে
3. Brand story (“Since 2014” ধাঁচ): পুরো প্রস্থের background ভিডিও, মাঝে লেখা ও দুটি বাটন, pause বাটন
4. Best Sellers: 3×2 grid-এ 6টি প্রোডাক্ট
5. Collections: Men, Women, Children ব্লক; ছবি ও লেখা পালা করে বাম-ডানে; dot সহ ছবি slider, মূল্যসীমার box, বাটন
6. Customer reviews: একটি বড় উদ্ধৃতি কার্ড, নিচে লোগো tab দিয়ে বদল, উপরে 4.9/5 তারকা
7. Features: Everyday Comfort, Modern Silhouettes, Effortless Styling, Daily Essentials, Wearable Design, Clean Aesthetic; 3×2 কার্ড, প্রতিটিতে হেলানো দুই ছবি ও তিনটি ট্যাগ
8. সর্বশেষ 3টি blog: উপরে একটি বড় আনুভূমিক কার্ড, নিচে দুটি ছোট

### Shop (`/shop`)

- Hero: ছবি, “The new season” heading, দুটি বাটন
- সমান চওড়া চারটি pill ট্যাব (সক্রিয়টি কালো): All, Men’s, Women’s, Children’s
- 3 কলাম grid; মূল সাইটে 20টি প্রোডাক্ট
- সংযোজন: size, color, দাম, stock filter; sort (নতুন, দাম, জনপ্রিয়); “Load more”; empty state

### Single product (`/shop/[slug]`)

- মূল সাইট অনুযায়ী: বামে gallery (ছবির ভেতরে নিচে 5টি thumbnail, New badge); ডানে “Shop · category” breadcrumb, নাম, দাম, বর্ণনা, কালো পূর্ণ-প্রস্থ বাটন, icon সহ Material, Care, Warranty সারি
- নিচে এক সারিতে চারটি trust কার্ড: Trusted Quality, Real Time Tracking, Secure Payments, Easy Returns
- সংযোজন: color ও size, size guide, quantity, Add to cart, Buy now, wishlist, stock অবস্থা
- সংযোজন: verified review, related প্রোডাক্ট, মোবাইলে sticky Add to cart

### Cart ও Checkout

- Cart drawer ও `/cart`: quantity বদল, মুছে ফেলা, coupon, subtotal
- Checkout এক পেজে: যোগাযোগ, ঠিকানা (জেলা, থানা), delivery zone, payment, সারাংশ
- Payment: লঞ্চে Cash on Delivery; SSLCommerz ও bKash merchant account পাওয়ার পর চালু

### Contact, About, Blog

- Contact: hero; তিনটি কার্ডে ইমেইল, ফোন, location; বামে ছবি, ডানে ধূসর panel-এ ফর্ম ও কালো “Send Message” বাটন (First name, Last name, Email, Phone, Subject, Message)
- About: hero, rating ও partner লোগো marquee, ব্র্যান্ড বক্তব্য, চারটি পরিসংখ্যান (পিস, সন্তুষ্টি, স্টাইল, community)
- Blog পোস্ট: cover, type, শিরোনাম, পড়ার সময়, তারিখ, rich content, ছবি, “Next blog”

## Auth ও কাস্টমার অ্যাকাউন্ট

লগইন হবে Supabase Auth দিয়ে, আর অ্যাকাউন্ট ছাড়াও অর্ডার করা যাবে।

**Authentication**

- Email + password (ইমেইল যাচাই সহ) এবং Google login
- Phone OTP ঐচ্ছিক (SMS provider লাগবে)
- Password reset, session cookie-তে, লগইনের পর আগের পেজে ফেরত
- লগইনে guest cart অ্যাকাউন্টের cart-এর সাথে merge হবে

**Account layout:** ডেস্কটপে shadcn Sidebar, মোবাইলে Sheet।

| পেজ | থাকবে |
| --- | --- |
| Dashboard | মোট অর্ডার, চলমান অর্ডার, wishlist সংখ্যা, সাম্প্রতিক অর্ডার, default ঠিকানা |
| Orders | তালিকা, status filter |
| Order detail | আইটেম, status timeline, ঠিকানা, payment, courier tracking, invoice PDF, pending অবস্থায় cancel |
| Wishlist | কার্ড, সরাসরি cart-এ যোগ |
| Addresses | যোগ, সম্পাদনা, মুছে ফেলা, default নির্বাচন |
| Reviews | ডেলিভারি পাওয়া প্রোডাক্টে রেটিং, মন্তব্য, ছবি |
| Returns | 30 দিনের মধ্যে অনুরোধ, কারণ, ছবি, status |
| Profile | নাম, ফোন, avatar, newsletter পছন্দ |
| Security | password বদল, সব ডিভাইস থেকে logout, অ্যাকাউন্ট মুছার অনুরোধ |

## Admin ড্যাশবোর্ড

Admin প্যানেল থেকে পুরো দোকান চলবে; লেআউটে shadcn Sidebar, Breadcrumb ও Command search থাকবে।

| মডিউল | ফিচার |
| --- | --- |
| Overview | আজকের ও মাসের বিক্রি, অর্ডার, গড় অর্ডার মূল্য, নতুন গ্রাহক; বিক্রির chart; low stock; নতুন অর্ডার (Realtime) |
| Orders | filter, search, status বদল, bulk action, ম্যানুয়াল অর্ডার, invoice ও packing slip, courier booking ও tracking (Steadfast, Pathao, ম্যানুয়াল), refund নোট |
| Products | CRUD, একাধিক ছবি (drag করে সাজানো), variant (size × color), SKU, দাম, কাটা দাম, badge, draft/publish, SEO, CSV import/export |
| Inventory | variant ভিত্তিক stock, সমন্বয়ের ইতিহাস, low-stock সীমা |
| Categories ও collections | নাম, slug, ছবি, ক্রম, সক্রিয়তা |
| Customers | প্রোফাইল, অর্ডার ইতিহাস, মোট খরচ, note, block |
| Reviews | approve, reject, reply, home page-এ feature |
| Returns | অনুমোদন, বাতিল, stock ফেরত, refund status |
| Messages | contact ফর্মের inbox, read/replied status |
| Coupons | শতাংশ বা নির্দিষ্ট ছাড়, ন্যূনতম অর্ডার, মেয়াদ, ব্যবহার সীমা |
| Content | announcement bar, hero, সেকশনের ছবি ও লেখা, FAQ, নীতি পেজ |
| Blog | Tiptap editor, cover, type, draft, publish তারিখ |
| Subscribers | তালিকা ও CSV export |
| Reports | তারিখ অনুযায়ী বিক্রি, best seller, category ভিত্তিক আয়, coupon ব্যবহার |
| Settings | দোকানের তথ্য, currency, delivery zone ও চার্জ, payment ও courier চালু/বন্ধ, social লিংক |
| Staff | আমন্ত্রণ, রোল, activity log |

প্রতিটি তালিকায় server-side pagination, sort ও filter থাকবে। মুছে ফেলার আগে Alert Dialog দেখাবে।

## Database স্কিমা ও RLS

সব টেবিলে `id`, `created_at`, `updated_at` থাকবে এবং RLS চালু থাকবে। দাম রাখা হবে `numeric(12,2)` হিসেবে।

| টেবিল | মূল কলাম |
| --- | --- |
| `profiles` | user\_id, full\_name, phone, avatar\_url, role, is\_blocked |
| `addresses` | user\_id, name, phone, district, thana, line, is\_default |
| `categories` | name, slug, parent\_id, image, sort\_order, is\_active |
| `products` | name, slug, category\_id, description, material, care, warranty, price, compare\_price, badge, status |
| `product_images` | product\_id, path, alt, color, sort\_order |
| `product_variants` | product\_id, size, color, sku, price\_override, stock |
| `inventory_movements` | variant\_id, change, reason, order\_id, actor\_id |
| `carts`, `cart_items` | user\_id; cart\_id, variant\_id, qty |
| `wishlists` | user\_id, product\_id |
| `orders` | order\_no, user\_id, contact, address (snapshot), subtotal, discount, shipping, total, status, payment\_status, coupon\_id |
| `order_items` | order\_id, variant\_id, name, size, color, unit\_price, qty |
| `order_events` | order\_id, status, note, actor\_id |
| `payments` | order\_id, provider, transaction\_id (unique), amount, status, raw |
| `coupons` | code, type, value, min\_total, starts\_at, ends\_at, usage\_limit |
| `reviews` | product\_id, user\_id, order\_item\_id, rating, body, images, status, is\_featured |
| `return_requests` | order\_item\_id, user\_id, reason, images, status |
| `blog_posts` | title, slug, type, cover, content, read\_minutes, status, published\_at |
| `contact_messages` | first\_name, last\_name, email, phone, subject, message, status |
| `newsletter_subscribers` | email (unique), status |
| `site_content`, `settings` | key, value (jsonb) |
| `shipping_zones` | name, districts, fee |
| `audit_logs` | actor\_id, action, entity, entity\_id, diff |

`shipments` টেবিল: order\_id, provider (steadfast, pathao, manual), consignment\_id, tracking\_code, status, cod\_amount, delivery\_fee, raw। মালিক ও Staff পড়বে; লিখবে শুধু server ও Staff।

### RLS নীতি

| ডাটা | কে পড়বে | কে লিখবে |
| --- | --- | --- |
| Published প্রোডাক্ট, category, blog, content | সবাই | Staff, Admin |
| Profile, address, cart, wishlist | মালিক, Staff | মালিক |
| Order, payment, return | মালিক, Staff | শুধু server function ও Staff |
| Review | approved হলে সবাই | যাচাইকৃত ক্রেতা; moderation Staff |
| Contact, newsletter | Staff, Admin | server action দিয়ে সবাই |
| Settings (গোপন), audit log | Admin | Admin / system |

- ইউজার নিজের `role` বা `is_blocked` বদলাতে পারবে না।
- Staff যাচাই হবে `is_staff()` SQL function দিয়ে।
- Storage bucket: `products`, `content`, `avatars`, `reviews`, `returns`। `returns` private থাকবে।

## Backend লজিক, পেমেন্ট, ইমেইল

দাম, ছাড় ও stock সব সময় সার্ভারে হিসাব হবে; client থেকে আসা দাম গ্রহণ করা হবে না।

### Server actions ও endpoint

| নাম | কাজ |
| --- | --- |
| `addToCart`, `updateCartItem`, `mergeCart` | cart পরিচালনা |
| `applyCoupon` | coupon-এর শর্ত যাচাই |
| `placeOrder` | একটি Postgres transaction (RPC): stock lock, মোট হিসাব, order তৈরি, stock কমানো |
| `POST /api/payments/sslcommerz/ipn` | validation API দিয়ে লেনদেন ও amount যাচাই |
| `GET /api/payments/bkash/callback` | execute/query API দিয়ে নিশ্চিতকরণ |
| `cancelOrder`, `requestReturn`, `submitReview` | মালিকানা ও যোগ্যতা যাচাই |
| `sendContactMessage`, `subscribe` | zod validation, rate limit, spam protection |
| Admin actions | রোল যাচাই, পরিবর্তন, audit log, cache revalidate |

### অর্ডার নিয়ম

1. Status: pending → confirmed → processing → shipped → delivered
2. বিকল্প: cancelled (shipped-এর আগে), returned (delivered-এর পরে)
3. Online payment 30 মিনিটে সম্পন্ন না হলে অর্ডার বাতিল হয়ে stock ফেরত যাবে
4. একই callback বারবার এলেও payment একবারই গণনা হবে

### পেমেন্ট পরিকল্পনা

এখন কোনো merchant account নেই, তাই লঞ্চ হবে শুধু Cash on Delivery দিয়ে। SSLCommerz ও bKash-এর কোড sandbox-এ তৈরি ও পরীক্ষা করা থাকবে। Merchant account পাওয়ার পর live key বসিয়ে Settings থেকে চালু করা যাবে।

### Courier পরিকল্পনা

| পদ্ধতি | কাজ |
| --- | --- |
| Steadfast API | অর্ডার থেকে parcel booking, consignment ID, status sync |
| Pathao API | শহর, zone ও area নির্বাচন, parcel booking, status sync |
| ম্যানুয়াল | courier-এর নাম ও tracking নম্বর লিখে status বদল |

তিনটি পদ্ধতিই একটি সাধারণ courier interface ব্যবহার করবে, তাই পরে নতুন courier যোগ করা সহজ। API চালাতে courier-এর merchant account ও key লাগবে; তার আগে ম্যানুয়াল পদ্ধতি চলবে। Endpoint-এর বিস্তারিত integration-এর সময় অফিসিয়াল documentation থেকে মিলিয়ে নিতে হবে।

### ইমেইল ও notification

- গ্রাহক: verification, অর্ডার নিশ্চিতকরণ, shipped, delivered, return আপডেট
- Admin: নতুন অর্ডার, নতুন মেসেজ, low stock

### Environment variables

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SSLCZ_STORE_ID`, `SSLCZ_STORE_PASSWORD`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD`, `RESEND_API_KEY`, `NEXT_PUBLIC_SITE_URL`। গোপন key শুধু সার্ভারে থাকবে।

Courier: `STEADFAST_API_KEY`, `STEADFAST_SECRET_KEY`, `PATHAO_CLIENT_ID`, `PATHAO_CLIENT_SECRET`, `PATHAO_USERNAME`, `PATHAO_PASSWORD`, `PATHAO_STORE_ID`।

## Non-functional requirements

মোবাইল-first, দ্রুত ও নিরাপদ হওয়া বাধ্যতামূলক।

| বিষয় | লক্ষ্যমাত্রা |
| --- | --- |
| Performance | LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1; `next/image`, lazy video |
| Rendering | Store পেজ cached, admin পরিবর্তনে tag revalidate; account ও admin dynamic |
| SEO | Metadata, Open Graph, sitemap, robots, Product ও Article JSON-LD |
| Accessibility | WCAG 2.1 AA, keyboard ব্যবহার, alt text |
| Security | RLS, server-side validation, rate limit, security header, rich text sanitize |
| Responsive | 360px থেকে 1920px |
| Analytics | GA4, Meta Pixel (view, add to cart, purchase) |
| Reliability | error tracking (Sentry), database backup |

### ফোল্ডার কাঠামো

```text
src/
  app/
    (store)/  (auth)/  account/  admin/  api/
  components/
    ui/        # shadcn
    store/  account/  admin/
  features/    # cart, checkout, orders, products
  lib/
    supabase/  payments/  validations/
  emails/
  proxy.ts     # session refresh ও route guard
supabase/
  migrations/  seed.sql
```

## মাইলস্টোন, acceptance criteria ও বাকি কাজ

ছয়টি ধাপে কাজ হবে, প্রতিটি ধাপ পরীক্ষা করে পরেরটি শুরু।

| ধাপ | কাজ | শেষ হওয়ার শর্ত |
| --- | --- | --- |
| 1. ভিত্তি | project setup, থিম, schema, RLS, seed, auth | রোল অনুযায়ী route guard কাজ করে |
| 2. Storefront | Home, Shop, Product, About, Contact, Blog | সব পেজ responsive ও database থেকে আসে |
| 3. Commerce | cart, checkout, COD, payment sandbox, ম্যানুয়াল shipment, ইমেইল | guest ও customer অর্ডার সম্পন্ন করতে পারে |
| 4. Account | dashboard থেকে returns পর্যন্ত | গ্রাহক শুধু নিজের ডাটা দেখে |
| 5. Admin | সব মডিউল, Steadfast ও Pathao API | কোড ছাড়া দোকান চালানো যায় |
| 6. Launch | SEO, performance, test, deploy | নিচের সব শর্ত পূরণ |

### Launch acceptance criteria

- [ ] একই শেষ পিস একসাথে দুজন কিনলে শুধু একটি অর্ডার সফল হয়
- [ ] ভুল amount বা নকল payment callback অর্ডারকে paid করে না
- [ ] এক গ্রাহক অন্যের অর্ডার বা ঠিকানা দেখতে পারে না
- [ ] Customer `/admin`-এ ঢুকতে পারে না
- [ ] Admin-এর প্রোডাক্ট পরিবর্তন store-এ 1 মিনিটের মধ্যে দেখা যায়
- [ ] Checkout-এর Playwright test পাস করে
- [ ] মোবাইলে Lighthouse Performance ও SEO স্কোর 90+

### Build শুরুর আগে লাগবে

- [ ] Pikly-এর লোগো ফাইল (না থাকলে text wordmark ব্যবহার হবে)
- [ ] ঢাকার ভেতরে ও বাইরের delivery charge
- [ ] প্রোডাক্টের ছবি, BDT দাম, size ও color
- [ ] Steadfast ও Pathao-র merchant account ও API key
- [ ] দোকানের ফোন, ইমেইল, ঠিকানা ও social লিংক
