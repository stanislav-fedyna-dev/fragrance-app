"use client";

/**
 * Image upload component — drag-and-drop zone + file picker.
 * Story 3.2 — AC #7, #10
 */
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import {
  MAX_FILE_SIZE,
  ALLOWED_TYPES,
  MAX_IMAGES_PER_LISTING,
} from "~/lib/upload-constants";

interface ImageUploaderProps {
  listingId: string;
  currentImageCount: number;
  onUploadComplete: () => void;
}

export function ImageUploader({
  listingId,
  currentImageCount,
  onUploadComplete,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const remainingSlots = MAX_IMAGES_PER_LISTING - currentImageCount;

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).slice(0, remainingSlots);

      if (fileArray.length === 0) {
        toast.error("Максимум 5 фото на оголошення");
        return;
      }

      setUploading(true);

      for (const file of fileArray) {
        // Client-side validation
        if (file.size > MAX_FILE_SIZE) {
          toast.error(`${file.name}: Максимальний розмір — 5 МБ`);
          continue;
        }
        if (!ALLOWED_TYPES.includes(file.type)) {
          toast.error(`${file.name}: Дозволені формати: JPG, PNG, WebP`);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("listingId", listingId);

        try {
          const res = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const data = await res.json();
            toast.error(data.error ?? "Помилка завантаження");
            continue;
          }

          toast.success(`${file.name} завантажено`);
        } catch {
          toast.error(`${file.name}: Помилка мережі`);
        }
      }

      setUploading(false);
      onUploadComplete();
    },
    [listingId, remainingSlots, onUploadComplete],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files);
      }
    },
    [uploadFiles],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
      e.target.value = "";
    }
  };

  if (remainingSlots <= 0) {
    return (
      <p className="text-sm text-lichen">
        Досягнуто максимум {MAX_IMAGES_PER_LISTING} фото
      </p>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
        dragOver
          ? "border-sage bg-sage/10"
          : "border-lichen/40 hover:border-sage/60"
      } ${uploading ? "pointer-events-none opacity-50" : ""}`}
    >
      <Upload className="mb-2 h-8 w-8 text-lichen" />
      <p className="text-sm font-medium text-dark-sage">
        {uploading
          ? "Завантаження..."
          : "Перетягніть фото або натисніть для вибору"}
      </p>
      <p className="mt-1 text-xs text-lichen">
        JPG, PNG, WebP · до 5 МБ · ще {remainingSlots} фото
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
