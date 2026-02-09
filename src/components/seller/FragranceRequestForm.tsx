"use client";

/**
 * FragranceRequestForm — seller submits request to add a new fragrance.
 * Story 2.5, AC #7.
 */
import { useState } from "react";
import { toast } from "sonner";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

const concentrationOptions = [
  { value: "edp", label: "Eau de Parfum (EDP)" },
  { value: "edt", label: "Eau de Toilette (EDT)" },
  { value: "parfum", label: "Parfum" },
  { value: "cologne", label: "Cologne" },
  { value: "eau_fraiche", label: "Eau Fraîche" },
] as const;

export function FragranceRequestForm() {
  const [fragranceName, setFragranceName] = useState("");
  const [brand, setBrand] = useState("");
  const [concentration, setConcentration] = useState<string>("edp");
  const [notes, setNotes] = useState("");

  const submitRequest = api.catalog.submitRequest.useMutation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (fragranceName.length < 2 || !brand.trim()) return;

    try {
      await submitRequest.mutateAsync({
        fragranceName: fragranceName.trim(),
        brand: brand.trim(),
        concentration: concentration as "edp" | "edt" | "parfum" | "cologne" | "eau_fraiche",
        notes: notes.trim() || undefined,
      });

      toast.success("Запит надіслано! Ми розглянемо його найближчим часом");
      setFragranceName("");
      setBrand("");
      setConcentration("edp");
      setNotes("");
    } catch {
      toast.error("Не вдалося надіслати запит. Спробуйте ще раз.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="fragranceName">Назва парфуму</Label>
        <Input
          id="fragranceName"
          required
          maxLength={200}
          placeholder="Наприклад: Sauvage"
          value={fragranceName}
          onChange={(e) => setFragranceName(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="brand">Бренд</Label>
        <Input
          id="brand"
          required
          maxLength={100}
          placeholder="Наприклад: Dior"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="concentration">Концентрація</Label>
        <select
          id="concentration"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          value={concentration}
          onChange={(e) => setConcentration(e.target.value)}
        >
          {concentrationOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Додаткова інформація</Label>
        <textarea
          id="notes"
          maxLength={500}
          rows={3}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          placeholder="Будь-які додаткові відомості про парфум"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={submitRequest.isPending} className="w-full">
        {submitRequest.isPending ? "Надсилання..." : "Надіслати запит"}
      </Button>
    </form>
  );
}
