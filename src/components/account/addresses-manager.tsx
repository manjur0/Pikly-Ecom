"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Edit2, MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AddressRow } from "@/lib/data/account";
import { addressSchema, type AddressInput } from "@/lib/validations/account";
import { BD_DISTRICTS } from "@/lib/validations/commerce";

export function AddressesManager({ addresses }: { addresses: AddressRow[] }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<AddressInput>({
    resolver: zodResolver(addressSchema) as never,
    defaultValues: {
      name: "",
      phone: "",
      district: "Dhaka",
      thana: "",
      line: "",
      isDefault: false,
    },
  });

  const watchedDistrict = useWatch({ control: form.control, name: "district" });
  const watchedDefault = useWatch({ control: form.control, name: "isDefault" });

  function openCreate() {
    form.reset({
      id: undefined,
      name: "",
      phone: "",
      district: "Dhaka",
      thana: "",
      line: "",
      isDefault: addresses.length === 0,
    });
    setDialogOpen(true);
  }

  function openEdit(address: AddressRow) {
    form.reset({
      id: address.id,
      name: address.name,
      phone: address.phone,
      district: address.district,
      thana: address.thana,
      line: address.line,
      isDefault: address.is_default,
    });
    setDialogOpen(true);
  }

  function onSubmit(values: AddressInput) {
    startTransition(async () => {
      const res = await saveAddressAction(values);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(res.message ?? "Address saved");
        setDialogOpen(false);
      }
    });
  }

  function handleSetDefault(addressId: string) {
    startTransition(async () => {
      const res = await setDefaultAddressAction(addressId);
      if (res.error) toast.error(res.error);
      else toast.success(res.message ?? "Default address updated");
    });
  }

  function handleDelete(addressId: string) {
    startTransition(async () => {
      const res = await deleteAddressAction(addressId);
      if (res.error) toast.error(res.error);
      else toast.success(res.message ?? "Address deleted");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-medium tracking-tight">
            Delivery Addresses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage saved addresses across Bangladesh for faster checkout.
          </p>
        </div>

        <Button type="button" onClick={openCreate} className="h-10 px-5 text-xs">
          <Plus className="mr-1.5 size-4" />
          Add address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-2xl bg-card/70 p-12 text-center">
          <MapPin className="mx-auto size-6 text-muted-foreground" />
          <p className="mt-3 font-heading text-xl font-medium">
            No addresses saved yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Add your home or office address to prefill delivery details.
          </p>
          <Button type="button" onClick={openCreate} className="mt-5 h-10 px-6 text-xs">
            Add first address
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-2xl bg-white p-5 ring-1 ring-border"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-semibold">
                    {addr.name}
                  </span>
                  {addr.is_default && (
                    <Badge className="rounded-full bg-black text-[10px] text-white">
                      Default
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{addr.phone}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {addr.line}, {addr.thana}, {addr.district}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                {!addr.is_default && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleSetDefault(addr.id)}
                    className="h-8 bg-background text-xs"
                  >
                    Set default
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(addr)}
                  className="h-8 text-xs"
                >
                  <Edit2 className="mr-1.5 size-3" />
                  Edit
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-8 text-xs text-destructive hover:text-destructive"
                    >
                      <Trash2 className="mr-1 size-3" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-background">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this address?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will remove {addr.line} from your saved addresses.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(addr.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {form.getValues("id") ? "Edit address" : "Add delivery address"}
            </DialogTitle>
            <DialogDescription>
              Enter your Bangladesh shipping recipient and street details.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="addr-name">Recipient name</FieldLabel>
                <Input
                  id="addr-name"
                  className="h-10 bg-white"
                  {...form.register("name")}
                />
                <FieldError errors={[form.formState.errors.name]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="addr-phone">Mobile number</FieldLabel>
                <Input
                  id="addr-phone"
                  placeholder="017XXXXXXXX"
                  className="h-10 bg-white"
                  {...form.register("phone")}
                />
                <FieldError errors={[form.formState.errors.phone]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>District</FieldLabel>
                  <Select
                    value={watchedDistrict}
                    onValueChange={(val) => form.setValue("district", val)}
                  >
                    <SelectTrigger className="h-10 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BD_DISTRICTS.map((dist) => (
                        <SelectItem key={dist} value={dist}>
                          {dist}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[form.formState.errors.district]} />
                </Field>

                <Field>
                  <FieldLabel htmlFor="addr-thana">Area / Thana</FieldLabel>
                  <Input
                    id="addr-thana"
                    placeholder="Banani"
                    className="h-10 bg-white"
                    {...form.register("thana")}
                  />
                  <FieldError errors={[form.formState.errors.thana]} />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="addr-line">Street / House</FieldLabel>
                <Input
                  id="addr-line"
                  placeholder="House 14, Road 11, Block F"
                  className="h-10 bg-white"
                  {...form.register("line")}
                />
                <FieldError errors={[form.formState.errors.line]} />
              </Field>

              <Label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={watchedDefault}
                  onCheckedChange={(checked) =>
                    form.setValue("isDefault", Boolean(checked))
                  }
                />
                <span>Set as default delivery address</span>
              </Label>

              <Button type="submit" disabled={isPending} className="h-10 w-full">
                {isPending ? "Saving..." : "Save address"}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
