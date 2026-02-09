import { type Metadata } from "next";

import { RegisterForm } from "~/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Реєстрація | Fragrance App",
  description: "Створіть акаунт, щоб купувати парфуми",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
