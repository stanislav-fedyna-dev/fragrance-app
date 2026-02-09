import { type Metadata } from "next";

import { ForgotPasswordForm } from "~/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Забули пароль | Fragrance App",
  description: "Відновіть доступ до свого акаунту",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
