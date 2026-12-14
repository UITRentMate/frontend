import { useState } from 'react';
import { SafeImage } from '../../../components/ui/SafeImage';

export function RoomGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  if (images.length === 0) {
    return <div className="flex aspect-[16/10] items-center justify-center rounded-xl bg-tint text-muted">Chưa có ảnh phòng</div>;
  }
  const go = (d: number) => setIndex((i) => (i + d + images.length) % images.length);
  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-tint">
        <SafeImage src={images[index]} alt={`${name} – ảnh ${index + 1}`} loading="eager" className="h-full w-full object-cover" />
        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Ảnh trước" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 shadow hover:bg-white">‹</button>
            <button onClick={() => go(1)} aria-label="Ảnh sau" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 shadow hover:bg-white">›</button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-xs text-white">{index + 1}/{images.length}</span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button onClick={() => setIndex(i)} aria-label={`Xem ảnh ${i + 1}`} aria-current={i === index} className={`block overflow-hidden rounded-lg ring-2 ${i === index ? 'ring-brand' : 'ring-transparent opacity-70 hover:opacity-100'}`}>
                <SafeImage src={src} alt="" className="h-16 w-24 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
