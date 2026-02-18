"use client";

/**
 * Edit Listing Form — editable fields: price, quantity, comment.
 * Story 3.2 — AC #2
 */
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { useRouter } from "next/navigation";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { api } from "~/trpc/react";

const editFormSchema = z.object({
  price: z.coerce
    .number({ invalid_type_error: "Введіть число" })
    .min(1, "Мінімальна ціна — 1 ₴")
    .transform((v) => Math.round(v * 100)), // UAH → kopiykas
  quantity: z.coerce.number().int().min(1, "Мінімальна кількість — 1"),
  comment: z.string().max(500, "Максимум 500 символів").optional().nullable(),
});

type EditFormValues = z.infer<typeof editFormSchema>;

interface EditListingFormProps {
  listingId: string;
  defaultValues: {
    price: number; // kopiykas
    quantity: number;
    comment: string | null;
  };
}

export function EditListingForm({
  listingId,
  defaultValues,
}: EditListingFormProps) {
  const router = useRouter();
  const utils = api.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditFormValues>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      price: defaultValues.price / 100, // kopiykas → UAH for display
      quantity: defaultValues.quantity,
      comment: defaultValues.comment ?? "",
    },
  });

  const updateMutation = api.seller.updateListing.useMutation({
    onSuccess: () => {
      toast.success("Оголошення оновлено!");
      utils.seller.listMyListings.invalidate();
      router.push("/listings");
    },
    onError: (error) => {
      toast.error(error.message ?? "Не вдалось оновити оголошення");
    },
  });

  const onSubmit = (data: EditFormValues) => {
    updateMutation.mutate({
      id: listingId,
      price: data.price,
      quantity: data.quantity,
      comment: data.comment || null,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Price */}
      <div>
        <Label htmlFor="price">Ціна (₴)</Label>
        <Input
          id="price"
          type="number"
          step="0.01"
          min="1"
          {...register("price")}
          className="mt-1"
        />
        {errors.price && (
          <p className="mt-1 text-sm text-destructive">{errors.price.message}</p>
        )}
      </div>

      {/* Quantity */}
      <div>
        <Label htmlFor="quantity">Кількість</Label>
        <Input
          id="quantity"
          type="number"
          min="1"
          {...register("quantity")}
          className="mt-1"
        />
        {errors.quantity && (
          <p className="mt-1 text-sm text-destructive">
            {errors.quantity.message}
          </p>
        )}
      </div>

      {/* Comment */}
      <div>
        <Label htmlFor="comment">Коментар</Label>
        <Textarea
          id="comment"
          placeholder="Додаткова інформація про товар..."
          {...register("comment")}
          className="mt-1"
          rows={3}
        />
        {errors.comment && (
          <p className="mt-1 text-sm text-destructive">
            {errors.comment.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || updateMutation.isPending}
        className="w-full"
      >
        {updateMutation.isPending ? "Збереження..." : "Зберегти зміни"}
      </Button>
    </form>
  );
}
