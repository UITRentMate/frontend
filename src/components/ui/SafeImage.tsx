import { useState } from 'react';

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

/** Ảnh có fallback khi tải lỗi. */
export function SafeImage({ src, alt, className = '', ...rest }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-tint px-4 text-center text-sm text-muted ${className}`}>
        Không tải được ảnh
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} {...rest} />;
}
