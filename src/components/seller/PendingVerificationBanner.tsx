"use client";

import { Clock } from "lucide-react";

export function PendingVerificationBanner() {
  return (
    <div
      className="rounded-xl border border-amber-200 bg-amber-50 p-4"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-medium text-amber-800">
            Очікує верифікації — ваші документи на розгляді
          </p>
          <p className="mt-1 text-sm text-amber-600">
            Ви зможете створювати оголошення після верифікації
          </p>
        </div>
      </div>
    </div>
  );
}
