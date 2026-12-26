import type { Database } from "@/types/database";

export type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type ProductImageRow = Database["public"]["Tables"]["product_images"]["Row"];
export type ProductVariantRow = Database["public"]["Tables"]["product_variants"]["Row"];
export type BlogPostRow = Database["public"]["Tables"]["blog_posts"]["Row"];

export interface StorefrontProduct extends ProductRow {
  category: CategoryRow | null;
  images: ProductImageRow[];
  variants: ProductVariantRow[];
}

export interface StorefrontReview {
  id: string;
  authorName: string;
  authorRole: string;
  brandLabel: string;
  rating: number;
  quote: string;
}

export interface StorefrontSiteContent {
  announcementText: string;
  hero: {
    tag: string;
    title: string;
    subtitle: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  contact: {
    email: string;
    phone: string;
    address: string;
  };
}

const nowIso = "2026-12-26T06:00:00.000Z";

export const FALLBACK_CATEGORIES: CategoryRow[] = [
  {
    id: "cat-mens",
    name: "Men's",
    slug: "mens",
    parent_id: null,
    image: "/images/editorial/collection-mens.jpg",
    sort_order: 1,
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "cat-womens",
    name: "Women's",
    slug: "womens",
    parent_id: null,
    image: "/images/editorial/collection-womens.jpg",
    sort_order: 2,
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "cat-childrens",
    name: "Children's",
    slug: "childrens",
    parent_id: null,
    image: "/images/editorial/collection-childrens.jpg",
    sort_order: 3,
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

interface SeedProductSpec {
  id: string;
  name: string;
  slug: string;
  categorySlug: "mens" | "womens" | "childrens";
  description: string;
  material: string;
  care: string;
  warranty: string;
  price: number;
  compare_price: number | null;
  badge: string | null;
  primaryImage: string;
  secondaryImage: string;
}

const PRODUCT_SPECS: SeedProductSpec[] = [
  {
    id: "prod-1",
    name: "Relaxed Linen Overshirt",
    slug: "relaxed-linen-overshirt",
    categorySlug: "mens",
    description:
      "Breathable pure linen overshirt tailored for Dhaka weather with clean concealed buttons.",
    material: "100% European Flax Linen",
    care: "Cold gentle wash, hang dry in shade",
    warranty: "7-day easy size exchange",
    price: 2850,
    compare_price: 3200,
    badge: "New",
    primaryImage: "/images/products/overshirt.jpg",
    secondaryImage: "/images/editorial/collection-mens.jpg",
  },
  {
    id: "prod-2",
    name: "Heavyweight Boxy Tee",
    slug: "heavyweight-boxy-tee",
    categorySlug: "mens",
    description:
      "260 GSM combed cotton jersey tee with a structured drop-shoulder silhouette.",
    material: "100% Combed Ring-Spun Cotton (260 GSM)",
    care: "Machine wash cold inside out",
    warranty: "7-day easy size exchange",
    price: 1150,
    compare_price: null,
    badge: "Best seller",
    primaryImage: "/images/products/boxy-tee.jpg",
    secondaryImage: "/images/products/overshirt.jpg",
  },
  {
    id: "prod-3",
    name: "Pleated Wide Chino",
    slug: "pleated-wide-chino",
    categorySlug: "mens",
    description:
      "Double-pleated relaxed trouser crafted from peached cotton twill for all-day movement.",
    material: "98% Cotton, 2% Elastane Twill",
    care: "Cold wash, warm iron",
    warranty: "7-day easy size exchange",
    price: 2650,
    compare_price: 2950,
    badge: "New",
    primaryImage: "/images/products/trouser.jpg",
    secondaryImage: "/images/editorial/collection-mens.jpg",
  },
  {
    id: "prod-4",
    name: "Everyday Oxford Shirt",
    slug: "everyday-oxford-shirt",
    categorySlug: "mens",
    description:
      "Crisp brushed Oxford cloth button-down cut for effortless office-to-evening styling.",
    material: "100% Organic Cotton Oxford",
    care: "Machine wash cold, tumble dry low",
    warranty: "7-day easy size exchange",
    price: 2250,
    compare_price: null,
    badge: "Best seller",
    primaryImage: "/images/products/overshirt.jpg",
    secondaryImage: "/images/products/blazer.jpg",
  },
  {
    id: "prod-5",
    name: "Merino Knit Polo",
    slug: "merino-knit-polo",
    categorySlug: "mens",
    description:
      "Fine-gauge breathable knit polo with open Johnny collar and ribbed cuffs.",
    material: "70% Cotton, 30% Fine Merino",
    care: "Hand wash cold, dry flat",
    warranty: "7-day easy size exchange",
    price: 2450,
    compare_price: null,
    badge: "New",
    primaryImage: "/images/products/boxy-tee.jpg",
    secondaryImage: "/images/products/hoodie.jpg",
  },
  {
    id: "prod-6",
    name: "Minimalist Cargo Pant",
    slug: "minimalist-cargo-pant",
    categorySlug: "mens",
    description:
      "Clean-cut utility pant with flush bellows pockets and articulated knees.",
    material: "100% Cotton Ripstop",
    care: "Machine wash cold",
    warranty: "7-day easy size exchange",
    price: 2950,
    compare_price: 3400,
    badge: null,
    primaryImage: "/images/products/trouser.jpg",
    secondaryImage: "/images/products/jacket.jpg",
  },
  {
    id: "prod-7",
    name: "Structured Trench Jacket",
    slug: "structured-trench-jacket",
    categorySlug: "mens",
    description:
      "Lightweight water-repellent mac coat with matte horn buttons and storm welt.",
    material: "100% Water-Repellent Cotton Gabardine",
    care: "Dry clean recommended",
    warranty: "7-day easy size exchange",
    price: 4850,
    compare_price: 5400,
    badge: "New",
    primaryImage: "/images/products/jacket.jpg",
    secondaryImage: "/images/editorial/brand-story.jpg",
  },
  {
    id: "prod-8",
    name: "Draped Poplin Shirt Dress",
    slug: "draped-poplin-shirt-dress",
    categorySlug: "womens",
    description:
      "Architectural midi shirt dress with detachable waist tie and side seam pockets.",
    material: "100% Crisp Cotton Poplin",
    care: "Cold gentle wash, steam press",
    warranty: "7-day easy size exchange",
    price: 3250,
    compare_price: 3650,
    badge: "New",
    primaryImage: "/images/products/blazer.jpg",
    secondaryImage: "/images/editorial/collection-womens.jpg",
  },
  {
    id: "prod-9",
    name: "Tailored Linen Blazer",
    slug: "tailored-linen-blazer",
    categorySlug: "womens",
    description:
      "Unlined single-breasted blazer designed for effortless layering in warm climates.",
    material: "100% Breathable Linen",
    care: "Dry clean or gentle cold hand wash",
    warranty: "7-day easy size exchange",
    price: 4250,
    compare_price: null,
    badge: "Best seller",
    primaryImage: "/images/products/blazer.jpg",
    secondaryImage: "/images/editorial/collection-womens.jpg",
  },
  {
    id: "prod-10",
    name: "High-Rise Wide Trouser",
    slug: "high-rise-wide-trouser",
    categorySlug: "womens",
    description:
      "Fluid wide-leg trouser with sharp front pleats and an invisible side zip.",
    material: "65% Tencel Lyocell, 35% Linen",
    care: "Machine wash delicate cold",
    warranty: "7-day easy size exchange",
    price: 2750,
    compare_price: 3100,
    badge: "Best seller",
    primaryImage: "/images/products/trouser.jpg",
    secondaryImage: "/images/editorial/collection-womens.jpg",
  },
  {
    id: "prod-11",
    name: "Ribbed Sculpt Tank",
    slug: "ribbed-sculpt-tank",
    categorySlug: "womens",
    description:
      "Double-lined high-neck cotton rib tank that holds its shape wash after wash.",
    material: "95% Supima Cotton, 5% Elastane",
    care: "Machine wash cold",
    warranty: "7-day easy size exchange",
    price: 990,
    compare_price: null,
    badge: "New",
    primaryImage: "/images/products/boxy-tee.jpg",
    secondaryImage: "/images/products/blazer.jpg",
  },
  {
    id: "prod-12",
    name: "Soft Modal Co-ord Set",
    slug: "soft-modal-co-ord-set",
    categorySlug: "womens",
    description:
      "Relaxed longline tunic and straight lounge trouser in silky breathable modal.",
    material: "92% Modal, 8% Spandex",
    care: "Gentle cold wash, dry flat",
    warranty: "7-day easy size exchange",
    price: 3450,
    compare_price: 3900,
    badge: "New",
    primaryImage: "/images/products/hoodie.jpg",
    secondaryImage: "/images/editorial/collection-womens.jpg",
  },
  {
    id: "prod-13",
    name: "Pleated Midi Skirt",
    slug: "pleated-midi-skirt",
    categorySlug: "womens",
    description:
      "Sunburst-pleated A-line skirt with comfortable elasticated back waistband.",
    material: "100% Recycled Satin Crepe",
    care: "Hand wash cold, do not wring",
    warranty: "7-day easy size exchange",
    price: 2350,
    compare_price: null,
    badge: null,
    primaryImage: "/images/products/trouser.jpg",
    secondaryImage: "/images/products/blazer.jpg",
  },
  {
    id: "prod-14",
    name: "Cropped Cotton Cardigan",
    slug: "cropped-cotton-cardigan",
    categorySlug: "womens",
    description:
      "Soft-touch fisherman rib cardigan with natural corozo nut buttons.",
    material: "100% Combed Cotton Knit",
    care: "Cold gentle wash, dry flat",
    warranty: "7-day easy size exchange",
    price: 2550,
    compare_price: null,
    badge: "Best seller",
    primaryImage: "/images/products/hoodie.jpg",
    secondaryImage: "/images/products/blazer.jpg",
  },
  {
    id: "prod-15",
    name: "Junior Cotton Polo Tee",
    slug: "junior-cotton-polo-tee",
    categorySlug: "childrens",
    description:
      "Soft pique cotton polo designed for active play and breathable comfort.",
    material: "100% Organic Pique Cotton",
    care: "Machine wash warm",
    warranty: "7-day easy size exchange",
    price: 950,
    compare_price: null,
    badge: "New",
    primaryImage: "/images/products/boxy-tee.jpg",
    secondaryImage: "/images/editorial/collection-childrens.jpg",
  },
  {
    id: "prod-16",
    name: "Kids Chambray Dungaree",
    slug: "kids-chambray-dungaree",
    categorySlug: "childrens",
    description:
      "Adjustable-strap chambray overalls with reinforced knees and snap gusset.",
    material: "100% Cotton Chambray",
    care: "Machine wash cold",
    warranty: "7-day easy size exchange",
    price: 1650,
    compare_price: 1850,
    badge: "Best seller",
    primaryImage: "/images/products/jacket.jpg",
    secondaryImage: "/images/editorial/collection-childrens.jpg",
  },
  {
    id: "prod-17",
    name: "Junior Fleece Hoodie",
    slug: "junior-fleece-hoodie",
    categorySlug: "childrens",
    description:
      "Loopback French terry pullover hoodie with zero-itch brushed interior.",
    material: "100% Cotton French Terry",
    care: "Machine wash cold",
    warranty: "7-day easy size exchange",
    price: 1550,
    compare_price: null,
    badge: null,
    primaryImage: "/images/products/hoodie.jpg",
    secondaryImage: "/images/editorial/collection-childrens.jpg",
  },
  {
    id: "prod-18",
    name: "Kids Linen Kurta Shirt",
    slug: "kids-linen-kurta-shirt",
    categorySlug: "childrens",
    description:
      "Mandarin-collar cotton-linen blend shirt ideal for festive and family gatherings.",
    material: "55% Linen, 45% Cotton",
    care: "Gentle cold wash",
    warranty: "7-day easy size exchange",
    price: 1350,
    compare_price: 1550,
    badge: "New",
    primaryImage: "/images/products/overshirt.jpg",
    secondaryImage: "/images/editorial/collection-childrens.jpg",
  },
  {
    id: "prod-19",
    name: "Junior Drawstring Jogger",
    slug: "junior-drawstring-jogger",
    categorySlug: "childrens",
    description:
      "Tapered cotton twill jogger with soft rib ankles and functional side pockets.",
    material: "98% Cotton, 2% Elastane",
    care: "Machine wash cold",
    warranty: "7-day easy size exchange",
    price: 1250,
    compare_price: null,
    badge: null,
    primaryImage: "/images/products/trouser.jpg",
    secondaryImage: "/images/editorial/collection-childrens.jpg",
  },
  {
    id: "prod-20",
    name: "Kids Poplin Tiered Dress",
    slug: "kids-poplin-tiered-dress",
    categorySlug: "childrens",
    description:
      "Airy sleeveless tiered cotton dress with breathable cotton voile lining.",
    material: "100% Soft Cotton Poplin",
    care: "Machine wash gentle cold",
    warranty: "7-day easy size exchange",
    price: 1450,
    compare_price: null,
    badge: "Best seller",
    primaryImage: "/images/products/blazer.jpg",
    secondaryImage: "/images/editorial/collection-childrens.jpg",
  },
];

export const FALLBACK_PRODUCTS: StorefrontProduct[] = PRODUCT_SPECS.map(
  (spec, idx) => {
    const category =
      FALLBACK_CATEGORIES.find((c) => c.slug === spec.categorySlug) ?? null;

    const sizes = ["S", "M", "L", "XL"];
    const colors = ["Charcoal", "Sand"];
    const variants: ProductVariantRow[] = [];

    for (const size of sizes) {
      for (const color of colors) {
        const isSoldOut = idx % 5 === 0 && size === "XL" && color === "Sand";
        variants.push({
          id: `${spec.id}-${size}-${color}`,
          product_id: spec.id,
          size,
          color,
          sku: `${spec.slug.toUpperCase()}-${size}-${color.slice(0, 3).toUpperCase()}`,
          price_override: null,
          stock: isSoldOut ? 0 : size === "M" ? 16 : 9,
          created_at: nowIso,
          updated_at: nowIso,
        });
      }
    }

    const images: ProductImageRow[] = [
      {
        id: `${spec.id}-img-1`,
        product_id: spec.id,
        path: spec.primaryImage,
        alt: `${spec.name} studio front view`,
        color: "Charcoal",
        sort_order: 0,
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: `${spec.id}-img-2`,
        product_id: spec.id,
        path: spec.secondaryImage,
        alt: `${spec.name} alternate styling`,
        color: "Sand",
        sort_order: 1,
        created_at: nowIso,
        updated_at: nowIso,
      },
    ];

    return {
      id: spec.id,
      name: spec.name,
      slug: spec.slug,
      category_id: category?.id ?? null,
      description: spec.description,
      material: spec.material,
      care: spec.care,
      warranty: spec.warranty,
      price: spec.price,
      compare_price: spec.compare_price,
      badge: spec.badge,
      status: "published",
      created_at: nowIso,
      updated_at: nowIso,
      category,
      images,
      variants,
    };
  }
);

export const FALLBACK_BLOG_POSTS: BlogPostRow[] = [
  {
    id: "blog-1",
    title: "How to Master the Art of Minimal Street Style",
    slug: "master-the-art-of-minimal-street-style",
    type: "Styling",
    cover: "/images/editorial/hero-main.jpg",
    content: {
      excerpt:
        "Learn the balance of clean silhouettes, breathable fabrics, and intentional layering for effortless everyday outfits.",
      body: "Minimal street style starts with proportion and fabric weight rather than loud logos. Pair a relaxed linen overshirt over a 260 GSM boxy tee, anchor the silhouette with double-pleated wide trousers, and stick to a monochrome or neutral earth palette that transitions from Dhaka afternoons to cool evenings.",
      sections: [
        {
          heading: "Start with Breathable Structure",
          text: "Choose fabrics that hold their architectural line without trapping heat—European flax linen, crisp cotton poplin, and open-weave French terry give structure even in humid weather.",
        },
        {
          heading: "Three-Tone Wardrobe Discipline",
          text: "Keep 80% of your closet in Charcoal, Sand, Bone, and Black so every top pairs naturally with every bottom.",
        },
      ],
    },
    read_minutes: 4,
    status: "published",
    published_at: "2026-12-20T08:00:00.000Z",
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "blog-2",
    title: "Elevate Everyday Outfits with Modern Essential Layering",
    slug: "elevate-everyday-outfits-modern-layering",
    type: "Lookbook",
    cover: "/images/editorial/collection-mens.jpg",
    content: {
      excerpt:
        "Discover why lightweight overshirts and unlined linen blazers elevate simple tees into tailored daily uniforms.",
      body: "Layering in Bangladesh requires garments designed specifically for airflow. Our unlined blazers and relaxed overshirts add sharp shoulder definition without bulky interlinings.",
      sections: [
        {
          heading: "Lightweight Outer Layers",
          text: "An unbuttoned overshirt over a heavyweight tee creates instant vertical lines while staying cool indoors and outdoors.",
        },
      ],
    },
    read_minutes: 5,
    status: "published",
    published_at: "2026-12-16T08:00:00.000Z",
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "blog-3",
    title: "Build a Capsule Wardrobe That Works Year-Round",
    slug: "build-a-capsule-wardrobe-year-round",
    type: "Care Guide",
    cover: "/images/editorial/collection-womens.jpg",
    content: {
      excerpt:
        "Fewer, better-made pieces mean faster mornings, less clutter, and garments that age gracefully with every wash.",
      body: "A year-round capsule starts with five core silhouettes: a crisp Oxford shirt, a structured boxy tee, a fluid wide trouser, a tailored linen blazer, and an all-weather trench.",
      sections: [
        {
          heading: "Simple Garment Longevity",
          text: "Cold-water washing inside out and air drying in shade preserve natural cotton and linen fibers twice as long as high-heat drying.",
        },
      ],
    },
    read_minutes: 3,
    status: "published",
    published_at: "2026-12-12T08:00:00.000Z",
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const FALLBACK_REVIEWS: StorefrontReview[] = [
  {
    id: "rev-1",
    authorName: "Farhana Rahman",
    authorRole: "Verified Customer · Dhaka",
    brandLabel: "LOOKBOOK",
    rating: 5,
    quote:
      "The attention to quality and fit is genuinely unmatched. The Tailored Linen Blazer has become my daily staple from Gulshan meetings to weekend dinners.",
  },
  {
    id: "rev-2",
    authorName: "Tanvir Ahmed",
    authorRole: "Verified Customer · Chattogram",
    brandLabel: "VOGUE",
    rating: 5,
    quote:
      "Heavyweight Boxy Tee feels substantial yet breathable even in peak afternoon heat. Delivery arrived in 48 hours neatly packed.",
  },
  {
    id: "rev-3",
    authorName: "Nadia Karim",
    authorRole: "Verified Customer · Banani",
    brandLabel: "ATELIER",
    rating: 5,
    quote:
      "Finally a local brand delivering minimalist tailoring with consistent sizing. The Wide Trouser drape is effortless.",
  },
  {
    id: "rev-4",
    authorName: "Arif Chowdhury",
    authorRole: "Verified Customer · Sylhet",
    brandLabel: "STUDIO",
    rating: 5,
    quote:
      "Exchanged a shirt size in two days without hassle. Stitching, horn buttons, and fabric weight rival luxury imports.",
  },
  {
    id: "rev-5",
    authorName: "Sadia Islam",
    authorRole: "Verified Customer · Uttara",
    brandLabel: "MODA",
    rating: 5,
    quote:
      "Bought matching linen pieces for myself and my son—clean silhouettes that look crisp straight off the hanger.",
  },
];

export const FALLBACK_SITE_CONTENT: StorefrontSiteContent = {
  announcementText:
    "New Season Drop · Free delivery inside Dhaka on orders over ৳3,000",
  hero: {
    tag: "New collection",
    title: "Premium wear for modern living",
    subtitle:
      "Thoughtfully crafted garments designed for everyday elegance, breathable comfort, and timeless Dhaka-to-anywhere wearability.",
    primaryLabel: "See all collections",
    primaryHref: "/shop",
    secondaryLabel: "About us",
    secondaryHref: "/about",
  },
  contact: {
    email: "hello@pikly.com.bd",
    phone: "+880 1700-000000",
    address: "House 14, Road 11, Banani, Dhaka 1213",
  },
};
