"use client";

/**
 * Admin — Create new fragrance page.
 * Story 2.1, AC #5.
 */
import { FragranceForm } from "~/components/admin/FragranceForm";

export default function NewFragrancePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Додати аромат</h1>
      <div className="rounded-md border bg-white p-6">
        <FragranceForm />
      </div>
    </div>
  );
}
