import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/account/profile-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerProfileData } from "@/lib/data/account";

export const metadata: Metadata = {
  title: "Profile",
};

async function ProfileContent() {
  const { user, profile, newsletterSubscribed } = await getCustomerProfileData();

  return (
    <ProfileForm
      userId={user.id}
      email={user.email ?? ""}
      initialFullName={profile.full_name ?? ""}
      initialPhone={profile.phone ?? ""}
      initialAvatarUrl={profile.avatar_url ?? ""}
      initialNewsletter={newsletterSubscribed}
    />
  );
}

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 max-w-xl rounded-2xl" />}>
      <ProfileContent />
    </Suspense>
  );
}
