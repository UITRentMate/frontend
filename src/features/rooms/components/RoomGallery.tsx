import { useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';

import { Dialog } from '@/components/ui/Dialog';
import { SafeImage } from '@/components/ui/SafeImage';

import type { RoomGalleryProps } from '../types';

export function RoomGallery({ images, name, totalImagesCount }: RoomGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-line bg-tint text-muted">
        Chưa có ảnh phòng
      </div>
    );
  }

  const mainImage = images[0];
  const topRightFirst = images[1] ?? images[0];
  const topRightSecond = images[2] ?? images[1] ?? images[0];
  const bottomRightImage = images[3] ?? images[2] ?? images[0];
  const displayCount = totalImagesCount ?? images.length;

  const openAt = (index: number) => {
    setActiveIndex(index % images.length);
    setLightboxOpen(true);
  };

  const step = (delta: number) =>
    setActiveIndex((cur) => (cur + delta + images.length) % images.length);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-tint md:col-span-7">
          <button
            type="button"
            onClick={() => openAt(0)}
            aria-label={`Phóng to ảnh chính của ${name}`}
            className="block h-[260px] w-full overflow-hidden sm:h-[340px] lg:h-[404px]"
          >
            <SafeImage
              src={mainImage}
              alt={`${name} – ảnh chính`}
              loading="eager"
              className="size-full object-cover transition duration-300 hover:scale-[1.02]"
            />
          </button>
          <span className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-lg bg-ink/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
            <Camera className="size-3.5" aria-hidden="true" />
            Ảnh phòng thực tế
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:col-span-5">
          <button
            type="button"
            onClick={() => openAt(1)}
            aria-label={`Xem ảnh 2 của ${name}`}
            className="h-[150px] overflow-hidden rounded-2xl border border-line bg-tint lg:h-[196px]"
          >
            <SafeImage
              src={topRightFirst}
              alt={`${name} – góc phòng 2`}
              className="size-full object-cover transition duration-300 hover:scale-[1.03]"
            />
          </button>

          <button
            type="button"
            onClick={() => openAt(2)}
            aria-label={`Xem ảnh 3 của ${name}`}
            className="h-[150px] overflow-hidden rounded-2xl border border-line bg-tint lg:h-[196px]"
          >
            <SafeImage
              src={topRightSecond}
              alt={`${name} – góc phòng 3`}
              className="size-full object-cover transition duration-300 hover:scale-[1.03]"
            />
          </button>

          <div className="relative col-span-2 h-[170px] overflow-hidden rounded-2xl border border-line bg-tint lg:h-[196px]">
            <button
              type="button"
              onClick={() => openAt(3)}
              aria-label={`Xem ảnh 4 của ${name}`}
              className="block size-full overflow-hidden"
            >
              <SafeImage
                src={bottomRightImage}
                alt={`${name} – góc phòng 4`}
                className="size-full object-cover transition duration-300 hover:scale-[1.03]"
              />
            </button>
            <button
              type="button"
              onClick={() => openAt(0)}
              className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-white/95 px-3.5 py-2 text-xs font-semibold text-ink shadow-sm transition hover:bg-white"
            >
              <LayoutGrid className="size-3.5 text-brand" aria-hidden="true" />
              Xem tất cả {displayCount} ảnh
            </button>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <Dialog
          title={`Hình ảnh thực tế — ${name}`}
          onClose={() => setLightboxOpen(false)}
          maxWidthClassName="w-[min(860px,calc(100%-32px))]"
        >
          <div className="space-y-4">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-tint">
              <SafeImage
                src={images[activeIndex]}
                alt={`${name} – ảnh ${activeIndex + 1}`}
                loading="eager"
                className="size-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Ảnh trước"
                    className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white"
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Ảnh sau"
                    className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white"
                  >
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                </>
              )}
              <span className="absolute right-3 bottom-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-white">
                {activeIndex + 1} / {images.length}
              </span>
            </div>

            {images.length > 1 && (
              <ul className="flex gap-2 overflow-x-auto pb-1">
                {images.map((src, index) => (
                  <li key={`${src}-${index}`} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Chọn ảnh ${index + 1}`}
                      aria-current={index === activeIndex}
                      className={`block overflow-hidden rounded-lg ring-2 transition ${
                        index === activeIndex
                          ? 'ring-brand'
                          : 'ring-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SafeImage src={src} alt="" className="h-16 w-24 object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
}
