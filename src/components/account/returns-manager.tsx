"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { submitReturnRequestAction } from "@/app/actions/account";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { EligibleReturnItem, ReturnRequestRow } from "@/lib/data/account";
import { formatBDT, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import {
  returnRequestSchema,
  type ReturnRequestInput,
} from "@/lib/validations/account";
import { cn } from "cn";

export function ReturnsManager({
  userId,
  eligibleItems,
  returnRequests,
}: {
  userId: string;
  eligibleItems: EligibleReturnItem[];
  returnRequests: ReturnRequestRow[];
}) {
  const [selectedItem, setSelectedItem] = useState<EligibleReturnItem | null>(
    eligibleItems[0] ?? null
  );
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ReturnRequestInput>({
    resolver: zodResolver(returnRequestSchema) as never,
    defaultValues: {
      orderItemId: eligibleItems[0]?.orderItemId ?? "",
      reason: "",
      images: [],
    },
  });

  const uploadedImages = useWatch({ control: form.control, name: "images" });

  function selectEligible(item: EligibleReturnItem) {
    setSelectedItem(item);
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
          .from("returns")
          .upload(path, file, { upsert: false });
        if (!error) {
          paths.push(path);
        }
      }

      form.setValue("images", paths.slice(0, 4));
      toast.success("Evidence photos uploaded privately.");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(values: ReturnRequestInput) {
    startTransition(async () => {
      const res = await submitReturnRequestAction(values);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(res.message ?? "Return request submitted");
        form.reset({ orderItemId: "", reason: "", images: [] });
      }
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Returns &amp; Exchanges
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Request a return within 30 days of delivery for unused items with tags
          intact.
        </p>
      </div>

      {/* Request Form */}
      <section className="rounded-2xl bg-white p-6 ring-1 ring-border">
        <div className="flex items-center gap-2">
          <RotateCcw className="size-4 text-muted-foreground" />
          <h2 className="font-heading text-xl font-medium">
            Request a return (within 30 days)
          </h2>
        </div>

        {eligibleItems.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            No delivered items are currently within the 30-day return window.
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
                    {item.name} ({item.size}) · {formatBDT(item.unitPrice)} ·{" "}
                    {item.orderNo}
                  </button>
                );
              })}
            </div>

            {selectedItem && (
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="return-reason">
                      Reason for return
                    </FieldLabel>
                    <Textarea
                      id="return-reason"
                      rows={4}
                      placeholder="Size exchange needed, stitching issue, wrong item received..."
                      className="bg-background"
                      {...form.register("reason")}
                    />
                    <FieldError errors={[form.formState.errors.reason]} />
                  </Field>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-card">
                      <Upload className="size-3.5" />
                      <span>
                        {uploading
                          ? "Uploading..."
                          : `Attach photos (${uploadedImages?.length ?? 0}/4)`}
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
                      {isPending ? "Submitting..." : "Submit return request"}
                    </Button>
                  </div>
                </FieldGroup>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Existing Return Requests */}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-medium">
          Your return requests
        </h2>
        {returnRequests.length === 0 ? (
          <div className="rounded-2xl bg-card/70 p-8 text-center text-xs text-muted-foreground">
            You have no return requests.
          </div>
        ) : (
          <div className="space-y-3">
            {returnRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-border"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {req.reason}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Requested on {formatDate(req.created_at)}
                  </p>
                </div>
                <Badge variant="secondary" className="capitalize">
                  {req.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
