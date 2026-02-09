/**
 * Seller fragrance request page — Story 2.5, AC #7.
 * Route: (seller)/catalog/request/
 * Verified seller can submit a request to add a new fragrance to the master catalog.
 */
import { FragranceRequestForm } from "~/components/seller/FragranceRequestForm";

export default function SellerFragranceRequestPage() {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold text-deep-forest">
        Запропонувати новий парфум
      </h1>
      <p className="mt-2 text-sm text-dark-sage">
        Заповніть форму, щоб запропонувати додати новий парфум до каталогу.
        Ми розглянемо ваш запит найближчим часом.
      </p>

      <div className="mt-6 rounded-lg border border-lichen/50 bg-white p-6 shadow-sm">
        <FragranceRequestForm />
      </div>
    </div>
  );
}
