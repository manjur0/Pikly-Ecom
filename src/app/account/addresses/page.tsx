import type { Metadata } from "next";
import { Suspense } from "react";
import { AddressesManager } from "@/components/account/addresses-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerAddresses } from "@/lib/data/account";

export const metadata: Metadata = {
  title: "Addresses",
};

async function AddressesContent() {
  const addresses = await getCustomerAddresses();
  return <AddressesManager addresses={addresses} />;
}

export default function AccountAddressesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
      <AddressesContent />
    </Suspense>
  );
}
