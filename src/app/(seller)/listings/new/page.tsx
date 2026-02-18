import Link from "next/link";
import { CreateListingForm } from "~/components/seller/CreateListingForm";
import { buildMetadata } from "~/lib/seo";

export const metadata = buildMetadata({
  title: "Нове оголошення",
  description: "Створіть нове оголошення про продаж парфумерії",
  noIndex: true,
});

export default function NewListingPage() {
  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-lichen">
        <Link href="/listings" className="hover:text-deep-forest">
          Мої оголошення
        </Link>
        <span>/</span>
        <span className="text-deep-forest">Нове оголошення</span>
      </nav>

      <h1 className="font-display mb-6 text-2xl font-bold text-deep-forest">
        Нове оголошення
      </h1>

      <CreateListingForm />
    </div>
  );
}
