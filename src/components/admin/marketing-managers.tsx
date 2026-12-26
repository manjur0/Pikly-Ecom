"use client";

import { useState, useTransition } from "react";
import { Download, Edit2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  deleteBlogPostAction,
  deleteCouponAction,
  saveBlogPostAction,
  saveCouponAction,
  saveSiteContentAction,
} from "@/app/actions/admin-management";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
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
import { formatBDT, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

type BlogPostRow = Database["public"]["Tables"]["blog_posts"]["Row"];
type SiteContentRow = Database["public"]["Tables"]["site_content"]["Row"];
type SubscriberRow = Database["public"]["Tables"]["newsletter_subscribers"]["Row"];

export function CouponsManager({
  coupons,
}: {
  coupons: {
    id: string;
    code: string;
    type: "percentage" | "fixed";
    value: number;
    min_total: number;
    usage_limit: number | null;
    used_count: number;
    is_active: boolean;
  }[];
}) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState("10");
  const [minTotal, setMinTotal] = useState("1000");
  const [usageLimit, setUsageLimit] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isPending, startTransition] = useTransition();

  function openCreate() {
    setEditingId(undefined);
    setCode("");
    setType("percentage");
    setValue("10");
    setMinTotal("1000");
    setUsageLimit("");
    setIsActive(true);
    setOpen(true);
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveCouponAction({
        id: editingId,
        code,
        type,
        value: Number(value) || 0,
        minTotal: Number(minTotal) || 0,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        isActive,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Coupon saved");
        setOpen(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-3.5" />
          New coupon
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Min Order</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-mono font-semibold">{c.code}</TableCell>
                <TableCell className="text-xs">
                  {c.type === "percentage" ? `${c.value}%` : formatBDT(c.value)}
                </TableCell>
                <TableCell className="text-xs">{formatBDT(c.min_total)}</TableCell>
                <TableCell className="text-xs">
                  {c.used_count} / {c.usage_limit ?? "∞"}
                </TableCell>
                <TableCell>
                  <Badge variant={c.is_active ? "secondary" : "outline"}>
                    {c.is_active ? "Active" : "Disabled"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => {
                        setEditingId(c.id);
                        setCode(c.code);
                        setType(c.type);
                        setValue(String(c.value));
                        setMinTotal(String(c.min_total));
                        setUsageLimit(c.usage_limit ? String(c.usage_limit) : "");
                        setIsActive(c.is_active);
                        setOpen(true);
                      }}
                    >
                      <Edit2 className="size-3.5" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" variant="ghost" size="icon-xs" className="text-destructive">
                          <Trash2 className="size-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-background">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete coupon {c.code}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Customers will no longer be able to apply this code.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteCouponAction(c.id);
                                if (res.error) toast.error(res.error);
                                else toast.success("Deleted");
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
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {editingId ? "Edit Coupon" : "New Coupon"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Code</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} className="bg-white uppercase" required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as "percentage" | "fixed")}>
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed (BDT)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Value</Label>
                <Input type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} className="bg-white" required />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Min Order (BDT)</Label>
                <Input type="number" min={0} value={minTotal} onChange={(e) => setMinTotal(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label>Usage Limit (optional)</Label>
                <Input type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} className="bg-white" />
              </div>
            </div>
            <Label className="flex items-center gap-2 text-xs">
              <Checkbox checked={isActive} onCheckedChange={(c) => setIsActive(Boolean(c))} />
              <span>Active</span>
            </Label>
            <Button type="submit" disabled={isPending} className="w-full">
              Save coupon
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SiteContentManager({ rows }: { rows: SiteContentRow[] }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(rows.map((r) => [r.key, JSON.stringify(r.value, null, 2)]))
  );
  const [newKey, setNewKey] = useState("");
  const [newJson, setNewJson] = useState('{"title": ""}');
  const [isPending, startTransition] = useTransition();

  function saveKey(key: string, jsonText: string) {
    startTransition(async () => {
      const res = await saveSiteContentAction({ key, valueJson: jsonText });
      if (res.error) toast.error(res.error);
      else toast.success(res.message ?? "Saved");
    });
  }

  return (
    <div className="space-y-6">
      {rows.map((row) => (
        <div key={row.id} className="rounded-2xl bg-white p-5 ring-1 ring-border">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-lg font-medium">{row.key}</h2>
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={() => saveKey(row.key, values[row.key] ?? "{}")}
            >
              Save {row.key}
            </Button>
          </div>
          <Textarea
            rows={5}
            value={values[row.key] ?? "{}"}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, [row.key]: e.target.value }))
            }
            className="mt-3 bg-background font-mono text-xs"
          />
        </div>
      ))}

      <div className="rounded-2xl bg-card p-5">
        <h3 className="font-heading text-base font-medium">
          Add / Update Content Block (e.g. faq, shipping_policy)
        </h3>
        <div className="mt-3 space-y-3">
          <Input
            placeholder="Content key (e.g. faq)"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            className="bg-white text-xs"
          />
          <Textarea
            rows={4}
            value={newJson}
            onChange={(e) => setNewJson(e.target.value)}
            className="bg-white font-mono text-xs"
          />
          <Button
            type="button"
            disabled={isPending || !newKey.trim()}
            onClick={() => saveKey(newKey, newJson)}
          >
            Save block
          </Button>
        </div>
      </div>
    </div>
  );
}

export function BlogManager({ posts }: { posts: BlogPostRow[] }) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("Styling");
  const [cover, setCover] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [bodyHtml, setBodyHtml] = useState("<p></p>");
  const [readMinutes, setReadMinutes] = useState("4");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  function openCreate() {
    setEditingId(undefined);
    setTitle("");
    setSlug("");
    setType("Styling");
    setCover("/images/editorial/hero-main.jpg");
    setExcerpt("");
    setBodyHtml("<p>Write your editorial story...</p>");
    setReadMinutes("4");
    setStatus("draft");
    setOpen(true);
  }

  function openEdit(post: BlogPostRow) {
    const content = (post.content ?? {}) as {
      excerpt?: string;
      bodyHtml?: string;
      body?: string;
    };
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setType(post.type);
    setCover(post.cover ?? "");
    setExcerpt(content.excerpt ?? "");
    setBodyHtml(content.bodyHtml ?? `<p>${content.body ?? ""}</p>`);
    setReadMinutes(String(post.read_minutes));
    setStatus(post.status);
    setOpen(true);
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !getSupabasePublicEnvOrNull()) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `blog/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("content").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("content").getPublicUrl(path);
        setCover(data.publicUrl);
        toast.success("Cover uploaded.");
      }
    } finally {
      setUploading(false);
    }
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveBlogPostAction({
        id: editingId,
        title,
        slug:
          slug ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        type,
        cover,
        excerpt,
        bodyHtml,
        readMinutes: Number(readMinutes) || 3,
        status,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Saved");
        setOpen(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-3.5" />
          New article
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="font-medium">{post.title}</TableCell>
                <TableCell className="text-xs">{post.type}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize">
                    {post.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(post.published_at)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    <Button type="button" variant="ghost" size="icon-xs" onClick={() => openEdit(post)}>
                      <Edit2 className="size-3.5" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" variant="ghost" size="icon-xs" className="text-destructive">
                          <Trash2 className="size-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-background">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete post?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This permanently removes &quot;{post.title}&quot;.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteBlogPostAction(post.id);
                                if (res.error) toast.error(res.error);
                                else toast.success("Deleted");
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
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {editingId ? "Edit Blog Post" : "New Blog Post"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} className="bg-white" required />
              </div>
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} className="bg-white" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Input value={type} onChange={(e) => setType(e.target.value)} className="bg-white" required />
              </div>
              <div className="space-y-1.5">
                <Label>Read minutes</Label>
                <Input type="number" min={1} value={readMinutes} onChange={(e) => setReadMinutes(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as "draft" | "published")}>
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label>Cover image URL</Label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-white px-3 py-1 text-xs">
                  <Upload className="size-3" />
                  <span>{uploading ? "Uploading..." : "Upload cover"}</span>
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="sr-only" />
                </label>
              </div>
              <Input value={cover} onChange={(e) => setCover(e.target.value)} className="bg-white" />
            </div>
            <div className="space-y-1.5">
              <Label>Excerpt</Label>
              <Textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="bg-white" />
            </div>
            <div className="space-y-1.5">
              <Label>Article Body (Tiptap)</Label>
              <TiptapEditor value={bodyHtml} onChange={setBodyHtml} />
            </div>
            <Button type="submit" disabled={isPending} className="w-full">
              Save article
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SubscribersTable({
  subscribers,
}: {
  subscribers: SubscriberRow[];
}) {
  function handleExportCsv() {
    const header = "email,status,created_at\n";
    const rows = subscribers
      .map((s) => `${s.email},${s.status},${s.created_at}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pikly-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={handleExportCsv} className="bg-white text-xs">
          <Download className="mr-1.5 size-3.5" />
          Export CSV
        </Button>
      </div>
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Subscribed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscribers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-xs text-muted-foreground">
                  No subscribers yet.
                </TableCell>
              </TableRow>
            ) : (
              subscribers.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-xs font-medium">{s.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(s.created_at)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
