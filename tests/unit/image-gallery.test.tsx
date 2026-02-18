/**
 * Tests for ImageGallery component.
 * Story 3.2 — AC #7, #8, #9
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

vi.mock("~/trpc/react", () => ({
  api: {
    seller: {
      reorderListingImages: {
        useMutation: () => ({
          mutate: vi.fn(),
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("lucide-react", () => ({
  X: () => <span>X</span>,
}));

// Mock dnd-kit to avoid complex pointer event simulation
vi.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  closestCenter: vi.fn(),
  PointerSensor: vi.fn(),
  useSensor: vi.fn(),
  useSensors: () => [],
}));

vi.mock("@dnd-kit/sortable", () => ({
  SortableContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  rectSortingStrategy: vi.fn(),
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
  }),
  arrayMove: vi.fn((arr: any[], from: number, to: number) => {
    const result = [...arr];
    const [removed] = result.splice(from, 1);
    result.splice(to, 0, removed);
    return result;
  }),
}));

vi.mock("@dnd-kit/utilities", () => ({
  CSS: { Transform: { toString: () => "" } },
}));

import { ImageGallery } from "~/components/seller/ImageGallery";

describe("ImageGallery", () => {
  const defaultProps = {
    listingId: "test-listing",
    images: [
      { id: "img-1", url: "https://cdn.example.com/1.webp", position: 0, blurPlaceholder: null },
      { id: "img-2", url: "https://cdn.example.com/2.webp", position: 1, blurPlaceholder: null },
    ],
    fallbackImageUrl: "/fallback.webp",
    onImagesChanged: vi.fn(),
  };

  it("renders image thumbnails", () => {
    const { container } = render(<ImageGallery {...defaultProps} />);
    const images = container.querySelectorAll("img");
    expect(images.length).toBe(2);
  });

  it("shows position numbers on images", () => {
    render(<ImageGallery {...defaultProps} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows fallback hint when no images", () => {
    render(
      <ImageGallery
        {...defaultProps}
        images={[]}
      />,
    );
    expect(
      screen.getByText("Додайте фото для кращого продажу"),
    ).toBeInTheDocument();
  });

  it("shows catalog fallback image when no seller images", () => {
    render(
      <ImageGallery
        {...defaultProps}
        images={[]}
      />,
    );
    expect(screen.getByText("Фото з каталогу (за замовчуванням)")).toBeInTheDocument();
  });

  it("renders delete button per image", () => {
    render(<ImageGallery {...defaultProps} />);
    const deleteButtons = screen.getAllByText("X");
    expect(deleteButtons.length).toBe(2);
  });
});
