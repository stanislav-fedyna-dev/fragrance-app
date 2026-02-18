"use client";

/**
 * Listing Images section — combines ImageUploader + ImageGallery.
 * Story 3.2 — AC #7, #8, #9
 */
import { useCallback } from "react";
import { api } from "~/trpc/react";
import { ImageUploader } from "./ImageUploader";
import { ImageGallery, type ListingImageItem } from "./ImageGallery";

interface ListingImagesSectionProps {
  listingId: string;
  initialImages: ListingImageItem[];
  fallbackImageUrl: string | null;
}

export function ListingImagesSection({
  listingId,
  initialImages,
  fallbackImageUrl,
}: ListingImagesSectionProps) {
  const utils = api.useUtils();

  const { data, refetch } = api.seller.getMyListing.useQuery(
    { id: listingId },
    { initialData: undefined },
  );

  // Use live data if available, otherwise initial
  const images: ListingImageItem[] = data
    ? data.images.map((img) => ({
        id: img.id,
        url: img.url,
        position: img.position,
        blurPlaceholder: img.blurPlaceholder,
      }))
    : initialImages;

  const handleChange = useCallback(() => {
    refetch();
    utils.seller.listMyListings.invalidate();
  }, [refetch, utils]);

  return (
    <div className="space-y-4">
      <h3 className="font-medium text-deep-forest">Фото оголошення</h3>
      <ImageGallery
        listingId={listingId}
        images={images}
        fallbackImageUrl={fallbackImageUrl}
        onImagesChanged={handleChange}
      />
      <ImageUploader
        listingId={listingId}
        currentImageCount={images.length}
        onUploadComplete={handleChange}
      />
    </div>
  );
}
