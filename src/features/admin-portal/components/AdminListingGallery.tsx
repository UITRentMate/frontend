import { useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Expand } from 'lucide-react';

import { Modal } from '@/components/ui';

import type { AdminListingGalleryProps } from '../types';

export function AdminListingGallery({
  images,
  listingTitle,
}: AdminListingGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  if (images.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-canvas/60 text-xs text-text-muted">
        Tin đăng chưa có hình ảnh minh họa.
      </div>
    );
  }

  const safeIndex = Math.min(selectedIndex, images.length - 1);
  const activeImage = images[safeIndex];
  const maxThumbs = 4;
  const visibleThumbs = images.slice(0, maxThumbs);
  const remainingCount = Math.max(0, images.length - maxThumbs);

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Main Preview */}
      <div className="group relative overflow-hidden rounded-2xl border border-border-subtle bg-slate-100">
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          aria-label={`Phóng to ảnh: ${activeImage.caption}`}
          className="block w-full text-left"
        >
          <img
            src={activeImage.url}
            alt={activeImage.caption || listingTitle}
            className="h-[260px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.01] sm:h-[340px]"
          />
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-brand-900/70 via-brand-900/20 to-transparent px-4 py-3 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900/75 px-3 py-1 text-[11px] font-medium backdrop-blur-xs">
            <Camera className="h-3.5 w-3.5" />
            {activeImage.caption}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-900/75 px-2.5 py-1 text-[11px] font-medium tabular-nums backdrop-blur-xs">
            <Expand className="h-3 w-3" />
            {safeIndex + 1}/{images.length}
          </span>
        </div>
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5">
          {visibleThumbs.map((img, index) => {
            const isLastWithMore = index === maxThumbs - 1 && remainingCount > 0;
            const isActive = safeIndex === index;

            return (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  if (isLastWithMore) {
                    setSelectedIndex(index);
                    setIsLightboxOpen(true);
                  } else {
                    setSelectedIndex(index);
                  }
                }}
                aria-label={
                  isLastWithMore
                    ? `Xem thêm ${remainingCount} ảnh khác`
                    : img.caption
                }
                aria-pressed={isActive}
                className={`relative overflow-hidden rounded-xl border-2 transition-all ${
                  isActive
                    ? 'border-brand-500 ring-2 ring-brand-500/20'
                    : 'border-transparent hover:border-brand-300'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.caption}
                  className="h-16 w-full object-cover sm:h-20"
                />
                {isLastWithMore && (
                  <span className="absolute inset-0 flex items-center justify-center bg-brand-900/65 text-xs font-bold text-white">
                    +{remainingCount} ảnh khác
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        title={activeImage.caption || listingTitle}
        description={`Ảnh ${safeIndex + 1} trên tổng số ${images.length} ảnh`}
        size="3xl"
      >
        <div
          className="relative flex flex-col gap-3 focus:outline-none"
          tabIndex={0}
          onKeyDown={(event) => {
            if (images.length <= 1) return;
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              handlePrev();
            } else if (event.key === 'ArrowRight') {
              event.preventDefault();
              handleNext();
            }
          }}
        >
          <div className="relative overflow-hidden rounded-2xl bg-brand-900/5">
            <img
              src={activeImage.url}
              alt={activeImage.caption || listingTitle}
              className="max-h-[65vh] w-full object-contain"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Ảnh trước"
                  className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-text-primary shadow-soft-md transition-colors hover:bg-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-text-primary shadow-soft-md transition-colors hover:bg-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
