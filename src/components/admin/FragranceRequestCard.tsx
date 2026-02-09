"use client";

/**
 * FragranceRequestCard — displays a fragrance request with approve/reject actions.
 * Story 2.5, AC #9.
 */
import { useState } from "react";
import { toast } from "sonner";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { concentrationShortLabels } from "~/lib/concentration";

interface RequestUser {
  id: string;
  name: string | null;
  email: string;
}

interface FragranceRequest {
  id: string;
  fragranceName: string;
  brand: string;
  concentration: string | null;
  notes: string | null;
  requesterSellerId: string;
  status: "pending" | "approved" | "rejected";
  adminNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
  requester: RequestUser;
}

interface FragranceRequestCardProps {
  request: FragranceRequest;
  onUpdate: () => void;
}

const statusConfig = {
  pending: { label: "Очікує", className: "bg-yellow-100 text-yellow-800" },
  approved: { label: "Схвалено", className: "bg-green-100 text-green-800" },
  rejected: { label: "Відхилено", className: "bg-red-100 text-red-800" },
} as const;

export function FragranceRequestCard({
  request,
  onUpdate,
}: FragranceRequestCardProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const approveMutation = api.catalog.approveRequest.useMutation();
  const rejectMutation = api.catalog.rejectRequest.useMutation();

  const isPending = request.status === "pending";
  const status = statusConfig[request.status];

  async function handleApprove() {
    try {
      await approveMutation.mutateAsync({ requestId: request.id });
      toast.success("Запит схвалено! Парфум додано до каталогу.");
      onUpdate();
    } catch {
      toast.error("Помилка при схваленні запиту");
    }
  }

  async function handleReject() {
    if (!rejectReason.trim()) return;
    try {
      await rejectMutation.mutateAsync({
        requestId: request.id,
        reason: rejectReason.trim(),
      });
      toast.success("Запит відхилено.");
      setShowRejectInput(false);
      setRejectReason("");
      onUpdate();
    } catch {
      toast.error("Помилка при відхиленні запиту");
    }
  }

  const concentrationLabel = request.concentration
    ? concentrationShortLabels[request.concentration] ?? request.concentration
    : "—";

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-gray-900">
              {request.fragranceName}
            </h3>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
            <span>{request.brand}</span>
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium">
              {concentrationLabel}
            </span>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            Від: {request.requester.name ?? request.requester.email} ·{" "}
            {request.createdAt.toLocaleDateString("uk-UA")}
          </p>

          {request.notes && (
            <p className="mt-2 text-sm text-gray-600">
              {request.notes}
            </p>
          )}

          {request.adminNotes && request.status !== "pending" && (
            <p className="mt-1 text-xs text-gray-500">
              Коментар адміна: {request.adminNotes}
            </p>
          )}
        </div>
      </div>

      {/* Action buttons for pending requests */}
      {isPending && (
        <div className="mt-3 border-t pt-3">
          {showRejectInput ? (
            <div className="space-y-2">
              <textarea
                className="w-full rounded-md border px-3 py-2 text-sm"
                rows={2}
                placeholder="Причина відхилення"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={!rejectReason.trim() || rejectMutation.isPending}
                  onClick={handleReject}
                >
                  Підтвердити відхилення
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowRejectInput(false);
                    setRejectReason("");
                  }}
                >
                  Скасувати
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={approveMutation.isPending}
                onClick={handleApprove}
              >
                Схвалити
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowRejectInput(true)}
              >
                Відхилити
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
