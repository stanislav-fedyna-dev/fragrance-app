"use client";

/**
 * Sortable image gallery with drag-to-reorder and delete.
 * Story 3.2 — AC #7, #8, #9
 */
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { X } from "lucide-react";
import { toast } from "sonner";
import { api } from "~/trpc/react";

export interface ListingImageItem {
  id: string;
  url: string;
  position: number;
  blurPlaceholder: string | null;
}

interface ImageGalleryProps {
  listingId: string;
  images: ListingImageItem[];
  fallbackImageUrl: string | null;
  onImagesChanged: () => void;
}

function SortableImage({
  image,
  onDelete,
}: {
  image: ListingImageItem;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: image.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group relative"
    >
      <Image
        src={image.url}
        alt=""
        width={150}
        height={150}
        placeholder={image.blurPlaceholder ? "blur" : "empty"}
        blurDataURL={image.blurPlaceholder ?? undefined}
        className="h-[150px] w-[150px] rounded-lg object-cover"
      />
      <span className="absolute top-1 left-1 rounded bg-deep-forest/70 px-1.5 py-0.5 text-xs text-cream">
        {image.position + 1}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(image.id);
        }}
        className="absolute top-1 right-1 rounded-full bg-destructive p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export function ImageGallery({
  listingId,
  images: initialImages,
  fallbackImageUrl,
  onImagesChanged,
}: ImageGalleryProps) {
  const [images, setImages] = useState<ListingImageItem[]>(initialImages);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  );

  const reorderMutation = api.seller.reorderListingImages.useMutation({
    onError: () => {
      toast.error("Не вдалось змінити порядок");
      setImages(initialImages);
    },
  });

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      setImages((prev) => {
        const oldIndex = prev.findIndex((img) => img.id === active.id);
        const newIndex = prev.findIndex((img) => img.id === over.id);
        const reordered = arrayMove(prev, oldIndex, newIndex).map(
          (img, idx) => ({ ...img, position: idx }),
        );

        reorderMutation.mutate({
          listingId,
          imageIds: reordered.map((img) => img.id),
        });

        return reordered;
      });
    },
    [listingId, reorderMutation],
  );

  const handleDelete = useCallback(
    async (imageId: string) => {
      try {
        const res = await fetch(`/api/upload/${imageId}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json();
          toast.error(data.error ?? "Не вдалось видалити фото");
          return;
        }
        setImages((prev) =>
          prev
            .filter((img) => img.id !== imageId)
            .map((img, idx) => ({ ...img, position: idx })),
        );
        toast.success("Фото видалено");
        onImagesChanged();
      } catch {
        toast.error("Помилка мережі");
      }
    },
    [onImagesChanged],
  );

  // Sync internal state when parent provides new images
  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  if (images.length === 0) {
    return (
      <div className="text-center">
        {fallbackImageUrl && (
          <div className="mb-3 inline-block">
            <Image
              src={fallbackImageUrl}
              alt="Фото з каталогу"
              width={150}
              height={150}
              className="rounded-lg object-cover opacity-60"
            />
            <p className="mt-1 text-xs text-lichen">
              Фото з каталогу (за замовчуванням)
            </p>
          </div>
        )}
        <p className="text-sm text-sage">
          Додайте фото для кращого продажу
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={images} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {images.map((image) => (
            <SortableImage
              key={image.id}
              image={image}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
