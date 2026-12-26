"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { submitContactMessageAction } from "@/app/actions/storefront";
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
  contactMessageSchema,
  type ContactMessageInput,
} from "@/lib/validations/storefront";

export function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const form = useForm<ContactMessageInput>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  function onSubmit(values: ContactMessageInput) {
    setSentMessage(null);
    startTransition(async () => {
      const result = await submitContactMessageAction(values);
      if (result.error) {
        toast.error(result.error);
      } else if (result.message) {
        setSentMessage(result.message);
        toast.success(result.message);
        form.reset();
      }
    });
  }

  return (
    <div className="rounded-2xl bg-card p-6 sm:p-10">
      <h2 className="font-heading text-2xl font-medium tracking-tight">
        Send us a message
      </h2>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Questions about sizing, orders, or wholesale? We reply within one
        business day.
      </p>

      {sentMessage && (
        <div className="mt-5 rounded-xl border border-border bg-white px-4 py-3 text-xs text-foreground">
          {sentMessage}
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6" noValidate>
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="contact-first">First name</FieldLabel>
              <Input
                id="contact-first"
                placeholder="Farhana"
                className="h-10 bg-white"
                {...form.register("firstName")}
              />
              <FieldError errors={[form.formState.errors.firstName]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="contact-last">Last name</FieldLabel>
              <Input
                id="contact-last"
                placeholder="Rahman"
                className="h-10 bg-white"
                {...form.register("lastName")}
              />
              <FieldError errors={[form.formState.errors.lastName]} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="contact-email">Email</FieldLabel>
              <Input
                id="contact-email"
                type="email"
                placeholder="you@example.com"
                className="h-10 bg-white"
                {...form.register("email")}
              />
              <FieldError errors={[form.formState.errors.email]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="contact-phone">Phone (optional)</FieldLabel>
              <Input
                id="contact-phone"
                type="tel"
                placeholder="+880 1700-000000"
                className="h-10 bg-white"
                {...form.register("phone")}
              />
              <FieldError errors={[form.formState.errors.phone]} />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
            <Input
              id="contact-subject"
              placeholder="Order inquiry or size advice"
              className="h-10 bg-white"
              {...form.register("subject")}
            />
            <FieldError errors={[form.formState.errors.subject]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="contact-message">Message</FieldLabel>
            <Textarea
              id="contact-message"
              rows={5}
              placeholder="How can we help?"
              className="bg-white"
              {...form.register("message")}
            />
            <FieldError errors={[form.formState.errors.message]} />
          </Field>

          <Button type="submit" disabled={isPending} className="h-11 w-full">
            {isPending ? "Sending message..." : "Send Message"}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
