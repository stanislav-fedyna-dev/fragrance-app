import { redirect } from "next/navigation";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { sellerProfiles } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { PendingVerificationBanner } from "~/components/seller/PendingVerificationBanner";

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Check seller profile and verification status
  const profile = await db.query.sellerProfiles.findFirst({
    where: eq(sellerProfiles.userId, session.user.id),
  });

  const isPending = profile?.verificationStatus === "pending";

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-6">
        {isPending && (
          <div className="mb-6">
            <PendingVerificationBanner />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
