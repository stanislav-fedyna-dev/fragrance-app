"use client";

/**
 * Admin — Edit fragrance page.
 * Story 2.1, AC #5: name/brand/slug fields are read-only (immutable).
 */
import { use } from "react";
import { api } from "~/trpc/react";
import { FragranceForm } from "~/components/admin/FragranceForm";

export default function EditFragrancePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: fragrance, isLoading, error } = api.catalog.getById.useQuery({ id });

  if (isLoading) {
    return (
      <div className="py-12 text-center text-gray-500">Завантаження...</div>
    );
  }

  if (error || !fragrance) {
    return (
      <div className="py-12 text-center text-red-500">
        Аромат не знайдено
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        Редагувати: {fragrance.brand} — {fragrance.name}
      </h1>
      <div className="rounded-md border bg-white p-6">
        <FragranceForm
          isEdit
          defaultValues={{
            id: fragrance.id,
            name: fragrance.name,
            brand: fragrance.brand,
            slug: fragrance.slug,
            concentration: fragrance.concentration,
            gender: fragrance.gender,
            year: fragrance.year ?? undefined,
            perfumer: fragrance.perfumer ?? undefined,
            description: fragrance.description ?? undefined,
            imageUrl: fragrance.imageUrl ?? undefined,
            notes: fragrance.notes.map((n) => ({
              type: n.type,
              name: n.name,
            })),
          }}
        />
      </div>
    </div>
  );
}
