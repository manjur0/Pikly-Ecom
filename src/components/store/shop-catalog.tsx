"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import type { CategoryRow, StorefrontProduct } from "@/lib/data/fallback-catalog";
import { formatBDT } from "@/lib/format";
import { cn } from "cn";

const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["Charcoal", "Sand"];
const MAX_PRICE = 6000;
const PAGE_SIZE = 12;

export function ShopCatalog({
  products,
  categories,
}: {
  products: StorefrontProduct[];
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "all";
  const initialSort = searchParams.get("sort") ?? "newest";

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  function setCategoryParam(slug: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (slug === "all") {
      next.delete("category");
    } else {
      next.set("category", slug);
    }
    setVisibleCount(PAGE_SIZE);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggleValue(list: string[], value: string, setter: (v: string[]) => void) {
    setter(
      list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
    );
  }

  function resetAllFilters() {
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange([0, MAX_PRICE]);
    setInStockOnly(false);
    setSortBy("newest");
    setVisibleCount(PAGE_SIZE);
    setCategoryParam("all");
  }

  const filteredProducts = useMemo(() => {
    const list = products.filter((product) => {
      if (activeCategory !== "all" && product.category?.slug !== activeCategory) {
        return false;
      }
      if (product.price < priceRange[0] || product.price > priceRange[1]) {
        return false;
      }
      if (selectedSizes.length > 0) {
        const hasSize = product.variants.some(
          (v) => selectedSizes.includes(v.size) && (!inStockOnly || v.stock > 0)
        );
        if (!hasSize) return false;
      }
      if (selectedColors.length > 0) {
        const hasColor = product.variants.some(
          (v) => selectedColors.includes(v.color) && (!inStockOnly || v.stock > 0)
        );
        if (!hasColor) return false;
      }
      if (inStockOnly) {
        const anyStock = product.variants.some((v) => v.stock > 0);
        if (!anyStock) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "popular") {
      return [...list].sort((a, b) => {
        const aBest = a.badge?.toLowerCase() === "best seller" ? 1 : 0;
        const bBest = b.badge?.toLowerCase() === "best seller" ? 1 : 0;
        return bBest - aBest;
      });
    }
    return list;
  }, [
    products,
    activeCategory,
    priceRange,
    selectedSizes,
    selectedColors,
    inStockOnly,
    sortBy,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const activeFilterCount =
    selectedSizes.length +
    selectedColors.length +
    (inStockOnly ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < MAX_PRICE ? 1 : 0);

  const tabs = [
    { slug: "all", label: "All" },
    ...categories.map((cat) => ({ slug: cat.slug, label: cat.name })),
  ];

  const filterControls = (
    <div className="space-y-6">
      {/* Sizes */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Size
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {SIZES.map((size) => (
            <Label
              key={size}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-card/70 px-3 py-2 text-xs font-medium"
            >
              <Checkbox
                checked={selectedSizes.includes(size)}
                onCheckedChange={() =>
                  toggleValue(selectedSizes, size, setSelectedSizes)
                }
              />
              <span>{size}</span>
            </Label>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Color
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {COLORS.map((color) => (
            <Label
              key={color}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-card/70 px-3 py-2 text-xs font-medium"
            >
              <Checkbox
                checked={selectedColors.includes(color)}
                onCheckedChange={() =>
                  toggleValue(selectedColors, color, setSelectedColors)
                }
              />
              <span>{color}</span>
            </Label>
          ))}
        </div>
      </div>

      {/* Price Slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-muted-foreground">
            Price (BDT)
          </span>
          <span className="font-medium text-foreground">
            {formatBDT(priceRange[0])} – {formatBDT(priceRange[1])}
          </span>
        </div>
        <Slider
          min={0}
          max={MAX_PRICE}
          step={100}
          value={priceRange}
          onValueChange={(value) =>
            setPriceRange([value[0] ?? 0, value[1] ?? MAX_PRICE])
          }
        />
      </div>

      {/* In Stock */}
      <Label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-card/70 px-3 py-2.5 text-xs font-medium">
        <Checkbox
          checked={inStockOnly}
          onCheckedChange={(checked) => setInStockOnly(Boolean(checked))}
        />
        <span>In stock only</span>
      </Label>

      {activeFilterCount > 0 && (
        <Button
          type="button"
          variant="outline"
          className="w-full bg-background text-xs"
          onClick={resetAllFilters}
        >
          Reset all filters
        </Button>
      )}
    </div>
  );

  return (
    <section className="pikly-container py-12">
      {/* 4 Equal-Width Category Pill Tabs */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {tabs.map((tab) => {
          const active = activeCategory === tab.slug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setCategoryParam(tab.slug)}
              className={cn(
                "h-11 rounded-full px-4 text-sm font-medium transition-colors",
                active
                  ? "bg-black text-white"
                  : "bg-card text-foreground hover:bg-card/70"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 bg-background px-4 text-xs">
                <SlidersHorizontal className="mr-1.5 size-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge className="ml-1.5 size-4 rounded-full p-0 text-[10px]">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 bg-background">
              <SheetHeader>
                <SheetTitle className="font-heading text-xl">Filter items</SheetTitle>
                <SheetDescription>
                  Refine pieces by size, color, availability, and BDT budget.
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6">{filterControls}</div>
            </SheetContent>
          </Sheet>

          <span className="text-xs text-muted-foreground">
            Showing {visibleProducts.length} of {filteredProducts.length} pieces
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">Sort by</span>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-9 w-[170px] rounded-full bg-white text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest arrivals</SelectItem>
              <SelectItem value="popular">Best sellers</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {selectedSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => toggleValue(selectedSizes, size, setSelectedSizes)}
              className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-xs font-medium"
            >
              Size: {size}
              <X className="size-3" />
            </button>
          ))}
          {selectedColors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => toggleValue(selectedColors, color, setSelectedColors)}
              className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-xs font-medium"
            >
              Color: {color}
              <X className="size-3" />
            </button>
          ))}
          {(priceRange[0] > 0 || priceRange[1] < MAX_PRICE) && (
            <button
              type="button"
              onClick={() => setPriceRange([0, MAX_PRICE])}
              className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-xs font-medium"
            >
              {formatBDT(priceRange[0])} – {formatBDT(priceRange[1])}
              <X className="size-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-xs font-medium"
            >
              In stock
              <X className="size-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Grid or Empty State */}
      {visibleProducts.length === 0 ? (
        <div className="mt-12 rounded-2xl bg-card/70 px-6 py-16 text-center">
          <h3 className="font-heading text-2xl font-medium">
            No pieces match your filters
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Try clearing a few size, color, or price filters to view more from the
            Pikly collection.
          </p>
          <Button type="button" onClick={resetAllFilters} className="mt-6 h-10 px-6">
            Reset filters
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {visibleCount < filteredProducts.length && (
            <div className="mt-12 flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="h-10 bg-background px-8 text-xs"
              >
                Load more pieces ({filteredProducts.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
