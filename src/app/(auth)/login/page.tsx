import { type Metadata } from "next";

import { LoginForm } from "~/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Увійти | Fragrance App",
  description: "Увійдіть у свій акаунт",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const callbackUrl =
    typeof params.callbackUrl === "string" ? params.callbackUrl : undefined;

  return <LoginForm callbackUrl={callbackUrl} />;
}
