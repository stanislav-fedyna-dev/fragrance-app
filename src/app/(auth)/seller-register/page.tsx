import { type Metadata } from "next";

import { SellerRegistrationForm } from "~/components/auth/SellerRegistrationForm";

export const metadata: Metadata = {
  title: "Реєстрація продавця | Fragrance App",
  description: "Зареєструйтесь як продавець на Fragrance App",
};

export default function SellerRegisterPage() {
  return <SellerRegistrationForm />;
}
