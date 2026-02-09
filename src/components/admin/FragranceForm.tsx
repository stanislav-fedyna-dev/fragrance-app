"use client";

/**
 * Fragrance create/edit form with dynamic notes editor.
 * Story 2.1, AC #5.
 */
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { api } from "~/trpc/react";
import { createFragranceSchema, type CreateFragranceInput } from "~/lib/validators/catalog";
import { generateFragranceSlug } from "~/lib/slug";

type FragranceFormData = CreateFragranceInput;

interface FragranceFormProps {
  /** Pre-fill for edit mode */
  defaultValues?: FragranceFormData & { id?: string; slug?: string };
  /** true = edit mode (name/brand read-only) */
  isEdit?: boolean;
}

const CONCENTRATIONS = [
  { value: "edt", label: "EDT" },
  { value: "edp", label: "EDP" },
  { value: "parfum", label: "Parfum" },
  { value: "cologne", label: "Cologne" },
  { value: "eau_fraiche", label: "Eau Fraîche" },
] as const;

const GENDERS = [
  { value: "masculine", label: "Чоловічий" },
  { value: "feminine", label: "Жіночий" },
  { value: "unisex", label: "Унісекс" },
] as const;

const NOTE_TYPES = [
  { value: "top", label: "Верхня" },
  { value: "heart", label: "Серцевина" },
  { value: "base", label: "Базова" },
] as const;

export function FragranceForm({ defaultValues, isEdit = false }: FragranceFormProps) {
  const router = useRouter();
  const utils = api.useUtils();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FragranceFormData>({
    resolver: zodResolver(createFragranceSchema),
    defaultValues: defaultValues ?? {
      name: "",
      brand: "",
      concentration: "edp",
      gender: "unisex",
      notes: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "notes",
  });

  const watchName = watch("name");
  const watchBrand = watch("brand");
  const watchConcentration = watch("concentration");

  // Slug preview
  const slugPreview =
    watchBrand && watchName && watchConcentration
      ? generateFragranceSlug(watchBrand, watchName, watchConcentration)
      : "";

  const createMutation = api.catalog.create.useMutation({
    onSuccess: () => {
      void utils.catalog.list.invalidate();
      router.push("/admin/catalog");
    },
  });

  const updateMutation = api.catalog.update.useMutation({
    onSuccess: () => {
      void utils.catalog.list.invalidate();
      router.push("/admin/catalog");
    },
  });

  const onSubmit = (data: FragranceFormData) => {
    if (isEdit && defaultValues?.id) {
      const { name, brand, ...updateData } = data;
      updateMutation.mutate({ id: defaultValues.id, ...updateData });
    } else {
      createMutation.mutate(data);
    }
  };

  const error = createMutation.error ?? updateMutation.error;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Назва *</Label>
          <Input
            id="name"
            {...register("name")}
            disabled={isEdit}
            className={isEdit ? "bg-gray-100" : ""}
          />
          {errors.name && (
            <p className="text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Brand */}
        <div className="space-y-2">
          <Label htmlFor="brand">Бренд *</Label>
          <Input
            id="brand"
            {...register("brand")}
            disabled={isEdit}
            className={isEdit ? "bg-gray-100" : ""}
          />
          {errors.brand && (
            <p className="text-xs text-red-500">{errors.brand.message}</p>
          )}
        </div>

        {/* Concentration */}
        <div className="space-y-2">
          <Label>Концентрація *</Label>
          <Select
            value={watchConcentration}
            onValueChange={(v) =>
              setValue("concentration", v as FragranceFormData["concentration"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONCENTRATIONS.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Gender */}
        <div className="space-y-2">
          <Label>Стать *</Label>
          <Select
            value={watch("gender")}
            onValueChange={(v) =>
              setValue("gender", v as FragranceFormData["gender"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {GENDERS.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Year */}
        <div className="space-y-2">
          <Label htmlFor="year">Рік</Label>
          <Input
            id="year"
            type="number"
            {...register("year", { valueAsNumber: true })}
            placeholder="2024"
          />
          {errors.year && (
            <p className="text-xs text-red-500">{errors.year.message}</p>
          )}
        </div>

        {/* Perfumer */}
        <div className="space-y-2">
          <Label htmlFor="perfumer">Парфумер</Label>
          <Input id="perfumer" {...register("perfumer")} />
        </div>

        {/* Image URL */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="imageUrl">URL зображення</Label>
          <Input
            id="imageUrl"
            type="url"
            {...register("imageUrl")}
            placeholder="https://..."
          />
          {errors.imageUrl && (
            <p className="text-xs text-red-500">{errors.imageUrl.message}</p>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Опис</Label>
        <Textarea id="description" {...register("description")} rows={3} />
      </div>

      {/* Slug Preview */}
      {slugPreview && (
        <div className="rounded-md bg-gray-50 p-3">
          <p className="text-xs text-gray-500">
            Slug: <span className="font-mono">{isEdit ? defaultValues?.slug : slugPreview}</span>
            {isEdit && " (незмінний)"}
          </p>
        </div>
      )}

      {/* Notes Editor */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Ноти</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ type: "top", name: "" })}
          >
            + Додати ноту
          </Button>
        </div>

        {fields.length === 0 && (
          <p className="text-sm text-gray-400">Ноти не додані</p>
        )}

        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-3">
            <Select
              value={watch(`notes.${index}.type`)}
              onValueChange={(v) =>
                setValue(
                  `notes.${index}.type`,
                  v as "top" | "heart" | "base",
                )
              }
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NOTE_TYPES.map((nt) => (
                  <SelectItem key={nt.value} value={nt.value}>
                    {nt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              {...register(`notes.${index}.name`)}
              placeholder="Назва ноти"
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => remove(index)}
              className="text-red-500"
            >
              ✕
            </Button>
          </div>
        ))}
      </div>

      {/* Submit */}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Збереження..."
            : isEdit
              ? "Зберегти зміни"
              : "Створити аромат"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/catalog")}
        >
          Скасувати
        </Button>
      </div>
    </form>
  );
}
