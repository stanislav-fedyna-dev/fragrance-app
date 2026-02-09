"use client";

/**
 * Admin fragrance request queue — Story 2.5, AC #9.
 * Route: (admin)/catalog/requests/
 * Lists pending fragrance requests sorted by created_at DESC.
 * Admin can approve (creates master_fragrances entry) or reject (with reason).
 */
import { api } from "~/trpc/react";
import { FragranceRequestCard } from "~/components/admin/FragranceRequestCard";
import { Skeleton } from "~/components/ui/skeleton";

export default function AdminRequestQueuePage() {
  const { data: requests, isLoading, refetch } = api.catalog.listRequests.useQuery();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Запити на додавання парфумів</h1>
      <p className="mt-1 text-sm text-gray-500">
        Перегляд та модерація запитів від продавців
      </p>

      <div className="mt-6 space-y-4">
        {isLoading && (
          <>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-lg border bg-white p-4">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="mt-2 h-4 w-32" />
                <Skeleton className="mt-2 h-4 w-64" />
              </div>
            ))}
          </>
        )}

        {!isLoading && requests && requests.length === 0 && (
          <div className="rounded-lg border bg-white p-8 text-center text-sm text-gray-500">
            Немає запитів на розгляд
          </div>
        )}

        {requests?.map((request) => (
          <FragranceRequestCard
            key={request.id}
            request={request}
            onUpdate={() => refetch()}
          />
        ))}
      </div>
    </div>
  );
}
