"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Upload, X, FileText, Loader2, AlertCircle } from "lucide-react";
import { Button } from "~/components/ui/button";

interface UploadedFile {
  url: string;
  key: string;
  name: string;
  type: string;
  preview?: string;
}

interface DocumentUploadProps {
  onFilesChange: (urls: string[]) => void;
  maxFiles?: number;
  error?: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export function DocumentUpload({
  onFilesChange,
  maxFiles = 5,
  error,
}: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      files.forEach((f) => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup only on unmount
  }, []);

  const uploadFile = useCallback(
    async (file: File): Promise<UploadedFile | null> => {
      if (file.size > MAX_FILE_SIZE) {
        setFileErrors((prev) => [
          ...prev,
          `${file.name}: Максимальний розмір 10МБ`,
        ]);
        return null;
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        setFileErrors((prev) => [
          ...prev,
          `${file.name}: Підтримуються JPG, PNG, WebP, PDF`,
        ]);
        return null;
      }

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setFileErrors((prev) => [
          ...prev,
          `${file.name}: ${data.error ?? "Помилка завантаження"}`,
        ]);
        return null;
      }

      const data = (await response.json()) as { url: string; key: string };

      const preview =
        file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;

      return {
        url: data.url,
        key: data.key,
        name: file.name,
        type: file.type,
        preview,
      };
    },
    [],
  );

  const handleFiles = useCallback(
    async (fileList: FileList) => {
      setFileErrors([]);
      const remaining = maxFiles - files.length;
      const toUpload = Array.from(fileList).slice(0, remaining);

      if (toUpload.length === 0) {
        setFileErrors([`Максимум ${maxFiles} файлів`]);
        return;
      }

      const uploadPromises = toUpload.map(async (file) => {
        const id = `${file.name}-${Date.now()}`;
        setUploading((prev) => ({ ...prev, [id]: true }));

        try {
          const result = await uploadFile(file);
          return result;
        } finally {
          setUploading((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }
      });

      const results = await Promise.all(uploadPromises);
      const successful = results.filter(Boolean) as UploadedFile[];

      if (successful.length > 0) {
        const newFiles = [...files, ...successful];
        setFiles(newFiles);
        onFilesChange(newFiles.map((f) => f.url));
      }
    },
    [files, maxFiles, uploadFile, onFilesChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      void handleFiles(e.dataTransfer.files);
    },
    [handleFiles],
  );

  const removeFile = useCallback(
    (index: number) => {
      const file = files[index];
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
      const newFiles = files.filter((_, i) => i !== index);
      setFiles(newFiles);
      onFilesChange(newFiles.map((f) => f.url));
    },
    [files, onFilesChange],
  );

  const isUploading = Object.keys(uploading).length > 0;

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border-2 border-dashed border-[#C4B99A] p-6 text-center transition-colors hover:border-sage hover:bg-sage/5"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Upload className="mx-auto mb-2 h-8 w-8 text-lichen" />
        <p className="text-sm font-medium text-deep-forest">
          Перетягніть файли або натисніть для вибору
        </p>
        <p className="mt-1 text-xs text-lichen">
          JPG, PNG, WebP, PDF до 10МБ. Макс. {maxFiles} файлів.
        </p>
      </div>

      {/* Upload progress */}
      {isUploading && (
        <div className="flex items-center gap-2 text-sm text-sage">
          <Loader2 className="h-4 w-4 animate-spin" />
          Завантаження...
        </div>
      )}

      {/* File errors */}
      {fileErrors.map((err, i) => (
        <div
          key={i}
          className="flex items-center gap-2 text-sm text-error"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {err}
        </div>
      ))}

      {/* Form validation error */}
      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}

      {/* Uploaded files list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={file.key}
              className="flex items-center gap-3 rounded-lg border border-[#C4B99A]/50 bg-white p-2"
            >
              {file.preview ? (
                <img
                  src={file.preview}
                  alt={file.name}
                  className="h-10 w-10 rounded-md object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-lichen/20">
                  <FileText className="h-5 w-5 text-lichen" />
                </div>
              )}
              <span className="min-w-0 flex-1 truncate text-sm text-deep-forest">
                {file.name}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-lichen hover:text-error"
                onClick={() => removeFile(index)}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Видалити</span>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
