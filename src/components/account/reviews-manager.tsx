"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Star, Upload } from "lucide-react";
import { toast } from "sonner";
import { submitReviewAction } from "@/app/actions/account";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { EligibleReviewItem, ReviewRow } from "@/lib/data/account";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { reviewSchema, type ReviewInput } from "@/lib/validations/account";
import { cn } from "cn";

export function ReviewsManager({
  userId,
  eligibleItems,
  reviews,
}: {
  userId: string;
  eligibleItems: EligibleReviewItem[];
  reviews: ReviewRow[];
}) {
  const [selectedItem, setSelectedItem] = useState<EligibleReviewItem | null>(
    eligibleItems[0] ?? null
  );
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema) as never,
    defaultValues: {
      productId: eligibleItems[0]?.productId ?? "",
      orderItemId: eligibleItems[0]?.orderItemId ?? "",
      rating: 5,
      body: "",
      images: [],
    },
  });

  const rating = useWatch({ control: form.control, name: "rating" });
  const uploadedImages = useWatch({ control: form.control, name: "images" });

  function selectEligible(item: EligibleReviewItem) {
    setSelectedItem(item);
    form.setValue("productId", item.productId);
    form.setValue("orderItemId", item.orderItemId);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4);
    if (files.length === 0 || !getSupabasePublicEnvOrNull()) return;

    setUploading(true);
    try {
      const supabase = createClient();
      const paths: string[] = [...(uploadedImages ?? [])];

      for (const file of files) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const { error } = await supabase.storage
          .from("reviews")
          .upload(path, file, { upsert: false });
        if (!error) {
          paths.push(path);
        }
      }

      form.setValue("images", paths.slice(0, 4));
      toast.success("Photos attached to review.");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(values: ReviewInput) {
    startTransition(async () => {
      const res = await submitReviewAction(values);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(res.message ?? "Review submitted");
        form.reset({
          productId: "",
          orderItemId: "",
          rating: 5,
          body: "",
          images: [],
        });
      }
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Product Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Share your fit and fabric feedback on delivered purchases.
        </p>
      </div>

      {/* Write a Review */}
      <section className="rounded-2xl bg-white p-6 ring-1 ring-border">
        <h2 className="font-heading text-xl font-medium">
          Delivered items ready to review
        </h2>

        {eligibleItems.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            You have no unreviewed delivered items right now. Once an order is
            marked delivered, it will appear here.
          </p>
        ) : (
          <div className="mt-4 space-y-6">
            <div className="flex flex-wrap gap-2">
              {eligibleItems.map((item) => {
                const active = selectedItem?.orderItemId === item.orderItemId;
                return (
                  <button
                    key={item.orderItemId}
                    type="button"
                    onClick={() => selectEligible(item)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-black text-white"
                        : "bg-card text-foreground hover:bg-card/80"
                    )}
                  >
                    {item.name} ({item.size}) · {item.orderNo}
                  </button>
                );
              })}
            </div>

            {selectedItem && (
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Rating</FieldLabel>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => form.setValue("rating", star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-1"
                        >
                          <Star
                            className={cn(
                              "size-5",
                              star <= rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-muted-foreground"
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="review-body">Your review</FieldLabel>
                    <Textarea
                      id="review-body"
                      rows={4}
                      placeholder="How did the fabric feel? How was the sizing?"
                      className="bg-background"
                      {...form.register("body")}
                    />
                    <FieldError errors={[form.formState.errors.body]} />
                  </Field>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-card">
                      <Upload className="size-3.5" />
                      <span>
                        {uploading
                          ? "Uploading..."
                          : `Add photos (${uploadedImages?.length ?? 0}/4)`}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileUpload}
                        className="sr-only"
                        disabled={uploading}
                      />
                    </label>

                    <Button type="submit" disabled={isPending} className="h-10 px-6 text-xs">
                      {isPending ? "Submitting..." : "Submit review"}
                    </Button>
                  </div>
                </FieldGroup>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Submitted Reviews */}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-medium">Your past reviews</h2>
        {reviews.length === 0 ? (
          <div className="rounded-2xl bg-card/70 p-8 text-center text-xs text-muted-foreground">
            You haven&apos;t submitted any reviews yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl bg-white p-5 ring-1 ring-border"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }, (_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <Badge variant="secondary" className="capitalize text-[11px]">
                    {rev.status}
                  </Badge>
                </div>
                <p className="mt-3 text-sm text-foreground">{rev.body}</p>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Submitted {formatDate(rev.created_at)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
