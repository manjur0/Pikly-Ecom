"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { updateProfileAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { profileSchema, type ProfileInput } from "@/lib/validations/account";

export function ProfileForm({
  userId,
  email,
  initialFullName,
  initialPhone,
  initialAvatarUrl,
  initialNewsletter,
}: {
  userId: string;
  email: string;
  initialFullName: string;
  initialPhone: string;
  initialAvatarUrl: string;
  initialNewsletter: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: initialFullName,
      phone: initialPhone,
      avatarUrl: initialAvatarUrl,
      newsletterSubscribed: initialNewsletter,
    },
  });

  const avatarUrl = useWatch({ control: form.control, name: "avatarUrl" });
  const newsletterSubscribed = useWatch({
    control: form.control,
    name: "newsletterSubscribed",
  });

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !getSupabasePublicEnvOrNull()) return;

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${userId}/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });

      if (error) {
        toast.error("Could not upload avatar.");
        return;
      }

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      form.setValue("avatarUrl", data.publicUrl);
      toast.success("Avatar uploaded. Save profile to apply.");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(values: ProfileInput) {
    startTransition(async () => {
      const res = await updateProfileAction(values);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(res.message ?? "Profile updated");
      }
    });
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your name, contact phone, avatar, and email preferences.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 ring-1 ring-border">
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex size-16 items-center justify-center overflow-hidden rounded-full bg-card text-sm font-semibold">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt="Profile avatar"
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <span>
                {(initialFullName || email || "P").slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-card">
            <Upload className="size-3.5" />
            <span>{uploading ? "Uploading..." : "Change avatar"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="sr-only"
              disabled={uploading}
            />
          </label>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="profile-email">Email</FieldLabel>
              <Input
                id="profile-email"
                value={email}
                disabled
                className="h-10 bg-card/60"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                className="h-10 bg-background"
                {...form.register("fullName")}
              />
              <FieldError errors={[form.formState.errors.fullName]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-phone">
                Phone number (Bangladesh)
              </FieldLabel>
              <Input
                id="profile-phone"
                placeholder="017XXXXXXXX"
                className="h-10 bg-background"
                {...form.register("phone")}
              />
              <FieldError errors={[form.formState.errors.phone]} />
            </Field>

            <Label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-card/70 px-3.5 py-3 text-xs font-medium">
              <Checkbox
                checked={newsletterSubscribed}
                onCheckedChange={(checked) =>
                  form.setValue("newsletterSubscribed", Boolean(checked))
                }
              />
              <span>
                Receive new arrival announcements and Pikly seasonal offers
              </span>
            </Label>

            <Button type="submit" disabled={isPending} className="h-10 px-6">
              {isPending ? "Saving changes..." : "Save profile"}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
