"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { LogOut, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  changePasswordAction,
  requestAccountDeletionAction,
  signOutAllDevicesAction,
} from "@/app/actions/account";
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
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/validations/account";

export function SecuritySettings() {
  const [isUpdatingPwd, startPwdTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deleteReason, setDeleteReason] = useState("");

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  function onPasswordSubmit(values: ChangePasswordInput) {
    startPwdTransition(async () => {
      const res = await changePasswordAction(values);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(res.message ?? "Password updated.");
        form.reset();
      }
    });
  }

  function handleDeleteRequest() {
    startDeleteTransition(async () => {
      const res = await requestAccountDeletionAction({
        reason: deleteReason || "Customer requested account deletion.",
      });
      if (res?.error) {
        toast.error(res.error);
      }
    });
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Security
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your password, revoke active sessions, or request account
          deletion.
        </p>
      </div>

      {/* Change Password */}
      <section className="rounded-2xl bg-white p-6 ring-1 ring-border">
        <h2 className="font-heading text-xl font-medium">Change password</h2>
        <form
          onSubmit={form.handleSubmit(onPasswordSubmit)}
          className="mt-4"
          noValidate
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="sec-password">New password</FieldLabel>
              <Input
                id="sec-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters, letter & number"
                className="h-10 bg-background"
                {...form.register("password")}
              />
              <FieldError errors={[form.formState.errors.password]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="sec-confirm">Confirm new password</FieldLabel>
              <Input
                id="sec-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="h-10 bg-background"
                {...form.register("confirmPassword")}
              />
              <FieldError errors={[form.formState.errors.confirmPassword]} />
            </Field>

            <Button type="submit" disabled={isUpdatingPwd} className="h-10 px-6">
              {isUpdatingPwd ? "Updating..." : "Update password"}
            </Button>
          </FieldGroup>
        </form>
      </section>

      {/* Sign Out Everywhere */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 ring-1 ring-border">
        <div>
          <h2 className="font-heading text-lg font-medium">
            Sign out of all devices
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            End every active session across phones and browsers.
          </p>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="bg-background">
              <LogOut className="mr-1.5 size-3.5" />
              Sign out everywhere
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-background">
            <AlertDialogHeader>
              <AlertDialogTitle>Sign out from all devices?</AlertDialogTitle>
              <AlertDialogDescription>
                You will be signed out on this device and any other browser or
                phone currently logged into your Pikly account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <form action={signOutAllDevicesAction}>
                <AlertDialogAction type="submit">Sign out all</AlertDialogAction>
              </form>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>

      {/* Account Deletion Request */}
      <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-sm">
            <h2 className="font-heading text-lg font-medium text-destructive">
              Request account deletion
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Submit a request to permanently close your Pikly account while
              preserving required order records.
            </p>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="destructive" size="sm">
                <Trash2 className="mr-1.5 size-3.5" />
                Request deletion
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-background">
              <AlertDialogHeader>
                <AlertDialogTitle>Request account deletion?</AlertDialogTitle>
                <AlertDialogDescription>
                  Let us know why you&apos;d like to close your account. We will
                  process your request and sign you out immediately.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <Textarea
                rows={3}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Reason for closing account..."
                className="bg-white"
              />
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeleting}
                  onClick={handleDeleteRequest}
                >
                  {isDeleting ? "Submitting..." : "Submit request"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </div>
  );
}
