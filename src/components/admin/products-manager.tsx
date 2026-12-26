"use client";

import { useMemo, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Edit2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteProductAction,
  importProductsCsvAction,
  saveProductAction,
} from "@/app/actions/admin-catalog";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatBDT } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];

interface AdminProductItem {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  categoryName: string;
  description: string | null;
  material: string | null;
  care: string | null;
  warranty: string | null;
  price: number;
  compare_price: number | null;
  badge: string | null;
  status: "draft" | "published" | "archived";
  images: { id: string; path: string; alt: string | null; color: string | null }[];
  variants: {
    id: string;
    size: string;
    color: string;
    sku: string;
    price_override: number | null;
    stock: number;
  }[];
}

export function ProductsManager({
  products,
  categories,
}: {
  products: AdminProductItem[];
  categories: CategoryRow[];
}) {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState(
    "name,slug,price,status,sku,size,color,stock\nRelaxed Cotton Shirt,relaxed-cotton-shirt,2450,published,RCS-M-BLK,M,Black,15"
  );
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);

  // Form fields
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ?? "");
  const [price, setPrice] = useState("1500");
  const [comparePrice, setComparePrice] = useState("");
  const [badge, setBadge] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");
  const [material, setMaterial] = useState("");
  const [care, setCare] = useState("");
  const [warranty, setWarranty] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<{ path: string; alt: string; color: string }[]>([]);
  const [variants, setVariants] = useState<
    { id?: string; size: string; color: string; sku: string; stock: number }[]
  >([{ size: "M", color: "Charcoal", sku: "NEW-SKU-M", stock: 10 }]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }, [products, search]);

  function openCreate() {
    setEditingId(undefined);
    setName("");
    setSlug("");
    setCategoryId(categories[0]?.id ?? "");
    setPrice("1500");
    setComparePrice("");
    setBadge("");
    setStatus("draft");
    setMaterial("");
    setCare("");
    setWarranty("7-day easy size exchange");
    setDescription("");
    setImages([]);
    setVariants([{ size: "M", color: "Charcoal", sku: `PKL-${Date.now().toString().slice(-5)}`, stock: 10 }]);
    setDialogOpen(true);
  }

  function openEdit(product: AdminProductItem) {
    setEditingId(product.id);
    setName(product.name);
    setSlug(product.slug);
    setCategoryId(product.category_id ?? "");
    setPrice(String(product.price));
    setComparePrice(product.compare_price ? String(product.compare_price) : "");
    setBadge(product.badge ?? "");
    setStatus(product.status);
    setMaterial(product.material ?? "");
    setCare(product.care ?? "");
    setWarranty(product.warranty ?? "");
    setDescription(product.description ?? "");
    setImages(
      product.images.map((i) => ({
        path: i.path,
        alt: i.alt ?? "",
        color: i.color ?? "",
      }))
    );
    setVariants(
      product.variants.length > 0
        ? product.variants.map((v) => ({
            id: v.id,
            size: v.size,
            color: v.color,
            sku: v.sku,
            stock: v.stock,
          }))
        : [{ size: "M", color: "Charcoal", sku: `${product.slug.toUpperCase()}-M`, stock: 0 }]
    );
    setDialogOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length || !getSupabasePublicEnvOrNull()) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: { path: string; alt: string; color: string }[] = [];
      for (const file of files) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `catalog/${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
        const { error } = await supabase.storage.from("products").upload(path, file);
        if (!error) {
          const { data } = supabase.storage.from("products").getPublicUrl(path);
          uploaded.push({ path: data.publicUrl, alt: name || "Product", color: "" });
        }
      }
      setImages((prev) => [...prev, ...uploaded]);
      toast.success("Images uploaded.");
    } finally {
      setUploading(false);
    }
  }

  function moveImage(index: number, delta: -1 | 1) {
    setImages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveProductAction({
        id: editingId,
        name,
        slug:
          slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        categoryId: categoryId || null,
        description,
        material,
        care,
        warranty,
        price: Number(price) || 0,
        comparePrice: comparePrice ? Number(comparePrice) : null,
        badge,
        status,
        images,
        variants,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Product saved");
        setDialogOpen(false);
      }
    });
  }

  function handleExportCsv() {
    const header = "name,slug,price,status,category,variants\n";
    const rows = products
      .map(
        (p) =>
          `"${p.name.replace(/"/g, '""')}",${p.slug},${p.price},${p.status},"${p.categoryName}",${p.variants.length}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pikly-products.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter products..."
          className="h-9 max-w-xs bg-white text-xs"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="bg-white text-xs"
            onClick={() => setCsvOpen(true)}
          >
            <Upload className="mr-1.5 size-3.5" />
            Import CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="bg-white text-xs"
            onClick={handleExportCsv}
          >
            <Download className="mr-1.5 size-3.5" />
            Export CSV
          </Button>
          <Button type="button" size="sm" onClick={openCreate}>
            <Plus className="mr-1.5 size-3.5" />
            New product
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price (BDT)</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-xs text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((prod) => {
                const totalStock = prod.variants.reduce((s, v) => s + v.stock, 0);
                return (
                  <TableRow key={prod.id}>
                    <TableCell>
                      <div className="font-medium">{prod.name}</div>
                      <div className="text-xs text-muted-foreground">/{prod.slug}</div>
                    </TableCell>
                    <TableCell className="text-xs">{prod.categoryName}</TableCell>
                    <TableCell className="font-medium">{formatBDT(prod.price)}</TableCell>
                    <TableCell className="text-xs">
                      {totalStock} ({prod.variants.length} variants)
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {prod.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => openEdit(prod)}
                        >
                          <Edit2 className="size-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-background">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete {prod.name}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This permanently removes the product and its variants.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() =>
                                  startTransition(async () => {
                                    const res = await deleteProductAction(prod.id);
                                    if (res.error) toast.error(res.error);
                                    else toast.success(res.message ?? "Deleted");
                                  })
                                }
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Product Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {editingId ? "Edit Product" : "New Product"}
            </DialogTitle>
            <DialogDescription>
              Manage BDT pricing, Tiptap description, images, and variants.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated-from-name"
                  className="bg-white"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Price (BDT)</Label>
                <Input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-white"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Compare Price</Label>
                <Input
                  type="number"
                  min={0}
                  value={comparePrice}
                  onChange={(e) => setComparePrice(e.target.value)}
                  className="bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) =>
                    setStatus(v as "draft" | "published" | "archived")
                  }
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Badge (optional)</Label>
                <Input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="New or Best seller"
                  className="bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Material</Label>
                <Input
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Care</Label>
                <Input
                  value={care}
                  onChange={(e) => setCare(e.target.value)}
                  className="bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description (Rich Text)</Label>
              <TiptapEditor value={description} onChange={setDescription} />
            </div>

            {/* Images */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Images ({images.length})</Label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium">
                  <Upload className="size-3" />
                  <span>{uploading ? "Uploading..." : "Upload images"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="space-y-2">
                {images.map((img, idx) => (
                  <div
                    key={`${img.path}-${idx}`}
                    className="flex items-center gap-2 rounded-lg bg-white p-2 text-xs ring-1 ring-border"
                  >
                    <Input
                      value={img.path}
                      onChange={(e) =>
                        setImages((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, path: e.target.value } : p
                          )
                        )
                      }
                      className="h-8 flex-1 text-xs"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => moveImage(idx, -1)}
                    >
                      <ArrowUp className="size-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => moveImage(idx, 1)}
                    >
                      <ArrowDown className="size-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Variants */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Variants ({variants.length})</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="bg-white"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      {
                        size: "L",
                        color: "Charcoal",
                        sku: `PKL-${Date.now().toString().slice(-4)}-${prev.length + 1}`,
                        stock: 10,
                      },
                    ])
                  }
                >
                  Add variant
                </Button>
              </div>
              <div className="space-y-2">
                {variants.map((v, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 items-center gap-2 rounded-lg bg-white p-2 ring-1 ring-border"
                  >
                    <Input
                      placeholder="Size"
                      value={v.size}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, size: e.target.value } : item
                          )
                        )
                      }
                      className="col-span-2 h-8 text-xs"
                    />
                    <Input
                      placeholder="Color"
                      value={v.color}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, color: e.target.value } : item
                          )
                        )
                      }
                      className="col-span-3 h-8 text-xs"
                    />
                    <Input
                      placeholder="SKU"
                      value={v.sku}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, sku: e.target.value } : item
                          )
                        )
                      }
                      className="col-span-4 h-8 text-xs"
                    />
                    <Input
                      type="number"
                      min={0}
                      placeholder="Stock"
                      value={v.stock}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, stock: Number(e.target.value) || 0 }
                              : item
                          )
                        )
                      }
                      className="col-span-2 h-8 text-xs"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      className="col-span-1"
                      disabled={variants.length <= 1}
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={isPending} className="h-10 w-full">
              {isPending ? "Saving..." : "Save product"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={csvOpen} onOpenChange={setCsvOpen}>
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Import Products via CSV
            </DialogTitle>
            <DialogDescription>
              Format: name,slug,price,status,sku,size,color,stock
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="bg-white font-mono text-xs"
          />
          <Button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await importProductsCsvAction(csvText);
                if (res.error) toast.error(res.error);
                else {
                  toast.success(res.message ?? "Imported");
                  setCsvOpen(false);
                }
              })
            }
          >
            Import CSV
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
