import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ImagePlus, Trash2 } from 'lucide-react';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { repairTicketsApi } from '@/features/repair-tickets/api/repairTicketsApi';
import { repairTicketKeys } from '@/features/repair-tickets/hooks/repairTicketKeys';
import type { RepairTicketPriority } from '@/features/repair-tickets/types';
import { validateSingleImageFile } from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import { Button, EmptyState } from '@/components/ui';

import type {
  IncidentActiveTargetOption,
  IncidentPreviewItem,
  IncidentScopeMode,
} from '../types';

export const IncidentReportFeature: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const isTenant = user?.role === 'tenant';

  const [scopeMode, setScopeMode] = useState<IncidentScopeMode>('room');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<RepairTicketPriority>('MEDIUM');
  const [previews, setPreviews] = useState<IncidentPreviewItem[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const url of previewUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  useEffect(() => {
    previewUrlsRef.current = previews.map((p) => p.url);
  }, [previews]);

  const activeContractsQuery = useQuery({
    queryKey: contractsDepositsKeys.allActiveForMeters(userId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ status: 'ACTIVE', page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id && isTenant),
    staleTime: 60_000,
  });

  const roomOptions = useMemo<IncidentActiveTargetOption[]>(() => {
    const seen = new Set<string>();
    const out: IncidentActiveTargetOption[] = [];
    for (const c of activeContractsQuery.data ?? []) {
      if (seen.has(c.room.id)) continue;
      seen.add(c.room.id);
      out.push({
        id: c.room.id,
        label: `Phòng ${c.room.roomCode}`,
        sublabel: c.room.property.name,
      });
    }
    return out;
  }, [activeContractsQuery.data]);

  const propertyOptions = useMemo<IncidentActiveTargetOption[]>(() => {
    const seen = new Set<string>();
    const out: IncidentActiveTargetOption[] = [];
    for (const c of activeContractsQuery.data ?? []) {
      const prop = c.room.property;
      if (seen.has(prop.id)) continue;
      seen.add(prop.id);
      out.push({ id: prop.id, label: prop.name, sublabel: 'Khu vực chung' });
    }
    return out;
  }, [activeContractsQuery.data]);

  useEffect(() => {
    if (!selectedRoomId && roomOptions.length > 0) {
      setSelectedRoomId(roomOptions[0].id);
    }
    if (!selectedPropertyId && propertyOptions.length > 0) {
      setSelectedPropertyId(propertyOptions[0].id);
    }
  }, [roomOptions, propertyOptions, selectedRoomId, selectedPropertyId]);

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFilesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length === 0) return;

    if (previews.length + picked.length > 5) {
      setFormError('Chỉ được đính kèm tối đa 5 ảnh sự cố ban đầu.');
      resetFileInput();
      return;
    }

    for (const file of picked) {
      const err = validateSingleImageFile(file, 'Ảnh sự cố');
      if (err) {
        setFormError(err);
        resetFileInput();
        return;
      }
    }

    setFormError(null);
    const additions: IncidentPreviewItem[] = picked.map((file, idx) => ({
      key: `${Date.now()}-${idx}-${file.name}`,
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews((prev) => [...prev, ...additions]);
    resetFileInput();
  };

  const handleRemovePreview = (key: string) => {
    setPreviews((prev) => {
      const target = prev.find((p) => p.key === key);
      if (target) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((p) => p.key !== key);
    });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      repairTicketsApi.create({
        ...(scopeMode === 'room' ? { roomId: selectedRoomId } : { propertyId: selectedPropertyId }),
        title: title.trim(),
        description: description.trim(),
        priority,
        attachments: previews.map((p) => p.file),
      }),
    onSuccess: async (created) => {
      setPreviews((prev) => {
        for (const p of prev) {
          URL.revokeObjectURL(p.url);
        }
        return [];
      });
      resetFileInput();
      await queryClient.invalidateQueries({ queryKey: repairTicketKeys.lists(userId) });
      if (mountedRef.current) {
        navigate(ROUTES.INCIDENT_DETAIL.replace(':id', encodeURIComponent(created.id)));
      }
    },
    onError: (err: Error) => {
      setFormError(err.message || 'Không thể gửi báo cáo sự cố.');
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const targetId = scopeMode === 'room' ? selectedRoomId : selectedPropertyId;
    if (!targetId) {
      setFormError('Vui lòng chọn phòng hoặc khu trọ gặp sự cố.');
      return;
    }
    if (title.trim().length < 5 || title.trim().length > 200) {
      setFormError('Tiêu đề sự cố phải từ 5 đến 200 ký tự.');
      return;
    }
    if (description.trim().length < 10 || description.trim().length > 2000) {
      setFormError('Mô tả chi tiết phải từ 10 đến 2000 ký tự.');
      return;
    }
    if (previews.length < 1 || previews.length > 5) {
      setFormError('Bắt buộc đính kèm từ 1 đến 5 ảnh hiện trạng sự cố.');
      return;
    }
    createMutation.mutate();
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Báo sự cố mới</h1>
          <p className="text-xs sm:text-sm text-text-muted">
            Mô tả tình trạng và đính kèm 1–5 ảnh thực tế để chủ trọ tiếp nhận xử lý nhanh nhất.
          </p>
        </div>
        <Link
          to={ROUTES.INCIDENTS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại danh sách
        </Link>
      </div>

      {!isTenant ? (
        <EmptyState
          title="Chỉ dành cho người thuê"
          description="Chỉ tài khoản người thuê đang lưu trú mới có thể gửi báo cáo sự cố mới."
          actionElement={
            user?.role === 'landlord' ? (
              <Link
                to={ROUTES.LANDLORD_INCIDENTS}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Mở quản lý sự cố chủ trọ
              </Link>
            ) : (
              <Link
                to={ROUTES.INCIDENTS}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Quay lại danh sách
              </Link>
            )
          }
        />
      ) : activeContractsQuery.isLoading ? (
        <div className="h-64 animate-pulse rounded-xl border border-border-subtle bg-surface-card" />
      ) : activeContractsQuery.isError ? (
        <EmptyState
          title="Không thể tải danh sách hợp đồng đang thuê"
          description={(activeContractsQuery.error as Error)?.message || 'Vui lòng thử lại.'}
          actionLabel="Thử lại"
          onAction={() => void activeContractsQuery.refetch()}
        />
      ) : roomOptions.length === 0 ? (
        <EmptyState
          title="Bạn chưa có hợp đồng đang hiệu lực"
          description="Chỉ cư dân đang ở trong phòng có hợp đồng đang hiệu lực mới có thể gửi báo sự cố."
          actionElement={
            <Link to={ROUTES.CONTRACTS} className="text-xs font-semibold text-brand-600 hover:underline">
              Xem hợp đồng của tôi
            </Link>
          }
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-5"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs font-medium text-danger"
            >
              {formError}
            </div>
          )}

          <fieldset disabled={createMutation.isPending} className="space-y-5 disabled:opacity-70">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-text-primary">Phạm vi sự cố</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setScopeMode('room')}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  scopeMode === 'room'
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-border-subtle text-text-secondary hover:bg-canvas'
                }`}
              >
                Sự cố trong phòng
              </button>
              <button
                type="button"
                onClick={() => setScopeMode('property')}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  scopeMode === 'property'
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-border-subtle text-text-secondary hover:bg-canvas'
                }`}
              >
                Khu vực chung của khu trọ
              </button>
            </div>
          </div>

          {scopeMode === 'room' ? (
            <div className="space-y-1.5">
              {roomOptions.length === 1 ? (
                <>
                  <span className="block text-xs font-semibold text-text-primary">
                    Phòng đang thuê
                  </span>
                  <div className="rounded-lg border border-border-subtle bg-canvas/50 px-3 py-2 text-sm font-medium text-text-primary">
                    {roomOptions[0].label} — {roomOptions[0].sublabel}
                  </div>
                </>
              ) : (
                <>
                  <label htmlFor="incident-room" className="block text-xs font-semibold text-text-primary">
                    Chọn phòng đang thuê
                  </label>
                  <select
                    id="incident-room"
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full rounded-lg border border-border-subtle bg-surface-card px-3 py-2 text-sm"
                  >
                    {roomOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} — {opt.sublabel}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              {propertyOptions.length === 1 ? (
                <>
                  <span className="block text-xs font-semibold text-text-primary">
                    Khu vực chung của khu trọ
                  </span>
                  <div className="rounded-lg border border-border-subtle bg-canvas/50 px-3 py-2 text-sm font-medium text-text-primary">
                    {propertyOptions[0].label}
                  </div>
                </>
              ) : (
                <>
                  <label htmlFor="incident-property" className="block text-xs font-semibold text-text-primary">
                    Chọn khu trọ (hành lang, cổng, máy bơm...)
                  </label>
                  <select
                    id="incident-property"
                    value={selectedPropertyId}
                    onChange={(e) => setSelectedPropertyId(e.target.value)}
                    className="w-full rounded-lg border border-border-subtle bg-surface-card px-3 py-2 text-sm"
                  >
                    {propertyOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </>
              )}
              <p className="text-[11px] text-text-muted">
                Với sự cố khu vực chung, chỉ chính người gửi báo cáo mới có quyền nghiệm thu/mở lại phiếu.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="incident-title" className="block text-xs font-semibold text-text-primary">
                Tiêu đề sự cố (5–200 ký tự)
              </label>
              <input
                id="incident-title"
                type="text"
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Vòi sen phòng tắm bị rò nước"
                className="w-full rounded-lg border border-border-subtle px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="incident-priority" className="block text-xs font-semibold text-text-primary">
                Mức độ ưu tiên
              </label>
              <select
                id="incident-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as RepairTicketPriority)}
                className="w-full rounded-lg border border-border-subtle bg-surface-card px-3 py-2 text-sm"
              >
                <option value="LOW">Thấp</option>
                <option value="MEDIUM">Trung bình</option>
                <option value="HIGH">Cao</option>
                <option value="URGENT">Khẩn cấp</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="incident-desc" className="block text-xs font-semibold text-text-primary">
              Mô tả chi tiết (10–2000 ký tự)
            </label>
            <textarea
              id="incident-desc"
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả rõ vị trí, mức độ ảnh hưởng và thời gian thuận tiện để sửa chữa..."
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-text-primary">
              Ảnh hiện trạng (bắt buộc 1–5 ảnh · JPEG/PNG/WebP · tối đa 5 MB mỗi ảnh)
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                id="incident-photos"
                type="file"
                multiple
                disabled={previews.length >= 5 || createMutation.isPending}
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFilesChange}
                className="peer sr-only"
              />
              <label
                htmlFor="incident-photos"
                aria-disabled={previews.length >= 5 || createMutation.isPending}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-sm border border-dashed border-brand-300 bg-brand-50/50 px-4 py-2 text-sm font-semibold text-brand-700 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-500 ${
                  previews.length >= 5 || createMutation.isPending
                    ? 'cursor-not-allowed opacity-50'
                    : 'cursor-pointer hover:border-brand-500 hover:bg-brand-50'
                }`}
              >
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{previews.length >= 5 ? 'Đã đủ 5 ảnh' : 'Tải ảnh lên'}</span>
              </label>
              <span className="text-xs text-text-muted tabular-nums">
                {previews.length > 0 ? `Đã chọn ${previews.length}/5 ảnh` : 'Chưa chọn ảnh nào'}
              </span>
            </div>

            {previews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {previews.map((item) => (
                  <div
                    key={item.key}
                    className="relative rounded-lg border border-border-subtle overflow-hidden bg-surface-muted"
                  >
                    <img src={item.url} alt={item.file.name} className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Xóa ảnh ${item.file.name}`}
                      onClick={() => handleRemovePreview(item.key)}
                      className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-danger shadow cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          </fieldset>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={createMutation.isPending}
              disabled={createMutation.isPending}
            >
              Gửi báo cáo sự cố
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default IncidentReportFeature;
