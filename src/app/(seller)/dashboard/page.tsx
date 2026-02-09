import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "Кабінет продавця | Fragrance App",
  description: "Панель управління продавця",
};

export default function SellerDashboardPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-deep-forest">
        Кабінет продавця
      </h1>
      <p className="mt-2 text-lichen">
        Ласкаво просимо до вашого кабінету продавця.
      </p>
    </div>
  );
}
