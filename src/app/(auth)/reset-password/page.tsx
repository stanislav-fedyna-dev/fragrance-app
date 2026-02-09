import { type Metadata } from "next";
import { redirect } from "next/navigation";

import { ResetPasswordForm } from "~/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Новий пароль | Fragrance App",
  description: "Встановіть новий пароль для акаунту",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : null;
  const email = typeof params.email === "string" ? params.email : null;

  if (!token || !email) {
    redirect("/forgot-password");
  }

  return <ResetPasswordForm token={token} email={email} />;
}
