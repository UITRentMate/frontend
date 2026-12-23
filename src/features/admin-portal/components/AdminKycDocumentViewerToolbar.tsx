import {
  Eye,
  EyeOff,
  Maximize2,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

import type { AdminKycDocumentViewerToolbarProps } from '../types';

export function AdminKycDocumentViewerToolbar({
  zoomPercent,
  showWatermark,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onRotate,
  onToggleWatermark,
  onOpenFullscreen,
}: AdminKycDocumentViewerToolbarProps) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-brand-900 px-3 py-1.5 text-white shadow-soft-md">
      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Thu nhỏ tài liệu"
        className="rounded-full p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
      >
        <ZoomOut className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={onResetZoom}
        title="Đặt lại tỷ lệ 100%"
        className="min-w-[46px] rounded-full px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums text-white transition-colors hover:bg-white/15"
      >
        {zoomPercent}%
      </button>

      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Phóng to tài liệu"
        className="rounded-full p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
      >
        <ZoomIn className="h-3.5 w-3.5" />
      </button>

      <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />

      <button
        type="button"
        onClick={onRotate}
        aria-label="Xoay tài liệu 90 độ"
        title="Xoay 90°"
        className="rounded-full p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
      >
        <RotateCw className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={onToggleWatermark}
        aria-label={showWatermark ? 'Ẩn watermark đối soát' : 'Hiện watermark đối soát'}
        title={showWatermark ? 'Ẩn watermark' : 'Hiện watermark'}
        className="rounded-full p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
      >
        {showWatermark ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
      </button>

      <button
        type="button"
        onClick={onOpenFullscreen}
        aria-label="Xem toàn màn hình"
        title="Toàn màn hình"
        className="rounded-full p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
