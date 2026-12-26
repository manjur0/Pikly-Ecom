"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signInWithGoogleAction,
  signUpAction,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

function GoogleButton({
  next,
  disabled,
  onError,
}: {
  next?: string;
  disabled: boolean;
  onError?: (message: string | null) => void;
}) {
  const [isPending, startTransition] = useTransition();

  function handleGoogleLogin() {
    onError?.(null);
    startTransition(async () => {
      const result = await signInWithGoogleAction(next);
      if (result?.error) {
        onError?.(result.error);
        toast.error(result.error);
      }
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 w-full bg-background"
      disabled={disabled || isPending}
      onClick={handleGoogleLogin}
    >
      {isPending ? "Redirecting to Google..." : "Continue with Google"}
    </Button>
  );
}

export function LoginForm({
  next,
  initialError,
}: {
  next?: string;
  initialError?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(
    initialError ?? null
  );

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      next: next ?? "",
    },
  });

  function onSubmit(values: LoginInput) {
    setServerError(null);
    startTransition(async () => {
      const result = await signInAction(values);
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      }
    });
  }

  return (
    <Card className="w-full max-w-md bg-card shadow-none ring-1 ring-border">
      <CardHeader className="space-y-1">
        <CardTitle className="font-heading text-2xl font-medium">
          Sign in to Pikly
        </CardTitle>
        <CardDescription>
          Access your orders, wishlist, and saved delivery addresses.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {serverError}
          </div>
        )}

        <GoogleButton next={next} disabled={isPending} onError={setServerError} />

        <FieldSeparator>or continue with email</FieldSeparator>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="login-email">Email</FieldLabel>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-10 bg-background"
                {...form.register("email")}
              />
              <FieldError errors={[form.formState.errors.email]} />
            </Field>

            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <Link
                  href="/forgot-password"
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="h-10 bg-background"
                {...form.register("password")}
              />
              <FieldError errors={[form.formState.errors.password]} />
            </Field>

            <Button type="submit" className="h-10 w-full" disabled={isPending}>
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t border-border/60 bg-transparent text-sm text-muted-foreground">
        New to Pikly?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="ml-1 font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </CardFooter>
    </Card>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      next: next ?? "",
    },
  });

  function onSubmit(values: RegisterInput) {
    setServerError(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await signUpAction(values);
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      } else if (result?.message) {
        setSuccessMessage(result.message);
        toast.success(result.message);
        form.reset();
      }
    });
  }

  return (
    <Card className="w-full max-w-md bg-card shadow-none ring-1 ring-border">
      <CardHeader className="space-y-1">
        <CardTitle className="font-heading text-2xl font-medium">
          Create your Pikly account
        </CardTitle>
        <CardDescription>
          Faster checkout, order tracking, and saved addresses across Bangladesh.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {serverError}
          </div>
        )}
        {successMessage && (
          <div className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
            {successMessage}
          </div>
        )}

        <GoogleButton next={next} disabled={isPending} onError={setServerError} />

        <FieldSeparator>or sign up with email</FieldSeparator>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="register-name">Full name</FieldLabel>
              <Input
                id="register-name"
                autoComplete="name"
                placeholder="Manjur Jubayer"
                className="h-10 bg-background"
                {...form.register("fullName")}
              />
              <FieldError errors={[form.formState.errors.fullName]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="register-email">Email</FieldLabel>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-10 bg-background"
                {...form.register("email")}
              />
              <FieldError errors={[form.formState.errors.email]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="register-password">Password</FieldLabel>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 chars, letter & number"
                className="h-10 bg-background"
                {...form.register("password")}
              />
              <FieldError errors={[form.formState.errors.password]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="register-confirm-password">
                Confirm password
              </FieldLabel>
              <Input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="h-10 bg-background"
                {...form.register("confirmPassword")}
              />
              <FieldError errors={[form.formState.errors.confirmPassword]} />
            </Field>

            <Button type="submit" className="h-10 w-full" disabled={isPending}>
              {isPending ? "Creating account..." : "Create account"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t border-border/60 bg-transparent text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="ml-1 font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  function onSubmit(values: ForgotPasswordInput) {
    setServerError(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await forgotPasswordAction(values);
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      } else if (result?.message) {
        setSuccessMessage(result.message);
        toast.success(result.message);
      }
    });
  }

  return (
    <Card className="w-full max-w-md bg-card shadow-none ring-1 ring-border">
      <CardHeader className="space-y-1">
        <CardTitle className="font-heading text-2xl font-medium">
          Reset your password
        </CardTitle>
        <CardDescription>
          Enter your email and we will send you a password recovery link.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {serverError}
          </div>
        )}
        {successMessage && (
          <div className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
            {successMessage}
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-10 bg-background"
                {...form.register("email")}
              />
              <FieldError errors={[form.formState.errors.email]} />
            </Field>

            <Button type="submit" className="h-10 w-full" disabled={isPending}>
              {isPending ? "Sending link..." : "Send reset link"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t border-border/60 bg-transparent text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="ml-1 font-medium text-foreground underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ResetPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: ResetPasswordInput) {
    setServerError(null);
    startTransition(async () => {
      const result = await resetPasswordAction(values);
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      }
    });
  }

  return (
    <Card className="w-full max-w-md bg-card shadow-none ring-1 ring-border">
      <CardHeader className="space-y-1">
        <CardTitle className="font-heading text-2xl font-medium">
          Choose a new password
        </CardTitle>
        <CardDescription>
          Enter a new password for your Pikly account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="reset-password">New password</FieldLabel>
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 chars, letter & number"
                className="h-10 bg-background"
                {...form.register("password")}
              />
              <FieldError errors={[form.formState.errors.password]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="reset-confirm-password">
                Confirm new password
              </FieldLabel>
              <Input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="h-10 bg-background"
                {...form.register("confirmPassword")}
              />
              <FieldError errors={[form.formState.errors.confirmPassword]} />
            </Field>

            <Button type="submit" className="h-10 w-full" disabled={isPending}>
              {isPending ? "Updating password..." : "Update password"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
