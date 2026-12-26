import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Droplets,
  Lock,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { getCurrentIctBillingMonth } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import type { MeterType } from '@/features/meters-invoices/types';
import { validateImageUploadFile } from '@/utils/contractValidators';

import {
  useLiveMeterReadings,
  type LiveMeterRoomRow,
} from '../hooks/useLiveMeterReadings';

interface RoomDraftInput {
  electricValue: string;
  waterValue: string;
  electricPhoto: File | null;
  waterPhoto: File | null;
}

const EMPTY_DRAFT: RoomDraftInput = {
  electricValue: '',
  waterValue: '',
  electricPhoto: null,
  waterPhoto: null,
};

interface OptionalPhotoButtonProps {
  label: string;
  file: File | null;
  disabled: boolean;
  onSelect: (file: File | null) => void;
  onError: (msg: string) => void;
}

const OptionalPhotoButton: React.FC<OptionalPhotoButtonProps> = ({
  label,
  file,
  disabled,
  onSelect,
  onError,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <label className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-text-secondary hover:border-brand-300 hover:text-brand-600 cursor-pointer">
        <Camera className="h-3 w-3" aria-hidden="true" />
        <span>{file ? 'Đổi ảnh' : label}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (!chosen) return;
            const err = validateImageUploadFile(chosen, 'ảnh công tơ');
            if (err) {
              onError(err);
              event.target.value = '';
              return;
            }
            onError('');
            onSelect(chosen);
            event.target.value = '';
          }}
        />
      </label>
      {previewUrl && (
        <>
          <img
            src={previewUrl}
            alt={label}
            className="h-7 w-10 rounded border border-slate-200 object-cover"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelect(null)}
            aria-label="Xóa ảnh đã chọn"
            className="rounded p-1 text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
};

export const MeterReadingsBatchView: React.FC = () => {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [billingMonth, setBillingMonth] = useState(() => getCurrentIctBillingMonth());
  const [searchQuery, setSearchQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<string, RoomDraftInput>>({});
  const [savingRoomId, setSavingRoomId] = useState<string | null>(null);
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [roomErrors, setRoomErrors] = useState<Record<string, string>>({});

  const live = useLiveMeterReadings(selectedPropertyId, billingMonth);

  useEffect(() => {
    if (!selectedPropertyId && live.properties.length > 0) {
      setSelectedPropertyId(live.properties[0].id);
    }
  }, [live.properties, selectedPropertyId]);

  const filteredRows = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return live.rows;
    return live.rows.filter(
      (row) =>
        row.room.roomCode.toLowerCase().includes(keyword) ||
        (row.contract.tenant?.fullName ?? '').toLowerCase().includes(keyword),
    );
  }, [live.rows, searchQuery]);

  const getDraft = (roomId: string): RoomDraftInput => drafts[roomId] ?? EMPTY_DRAFT;

  const updateDraft = (roomId: string, patch: Partial<RoomDraftInput>) => {
    setDrafts((prev) => ({
      ...prev,
      [roomId]: { ...(prev[roomId] ?? EMPTY_DRAFT), ...patch },
    }));
  };

  const saveSingleRoom = async (row: LiveMeterRoomRow): Promise<{ ok: boolean; savedCount: number; message?: string }> => {
    if (row.lockedInvoice) {
      return { ok: false, savedCount: 0, message: `Phòng ${row.room.roomCode}: hóa đơn đã phát hành.` };
    }
    const draft = getDraft(row.room.id);
    const tasks: Array<{ meterType: MeterType; value: string; photo: File | null }> = [];
    if (draft.electricValue.trim()) {
      tasks.push({
        meterType: 'ELECTRICITY',
        value: draft.electricValue.trim(),
        photo: draft.electricPhoto,
      });
    }
    if (draft.waterValue.trim()) {
      tasks.push({
        meterType: 'WATER',
        value: draft.waterValue.trim(),
        photo: draft.waterPhoto,
      });
    }
    if (tasks.length === 0) {
      return { ok: true, savedCount: 0 };
    }

    const errors: string[] = [];
    let savedCount = 0;

    for (const item of tasks) {
      if (!/^\d+(\.\d{1,3})?$/.test(item.value)) {
        errors.push(`${item.meterType === 'ELECTRICITY' ? 'Điện' : 'Nước'}: số không hợp lệ`);
        continue;
      }
      try {
        await metersInvoicesApi.recordMeterReading(row.contract.id, {
          billingMonth,
          meterType: item.meterType,
          currentValue: item.value,
          photo: item.photo,
        });
        savedCount += 1;
        // Clear only the meter that succeeded so retrying a failed sibling meter cannot re-upload or wipe photoUrl.
        updateDraft(
          row.room.id,
          item.meterType === 'ELECTRICITY'
            ? { electricValue: '', electricPhoto: null }
            : { waterValue: '', waterPhoto: null },
        );
      } catch (err) {
        errors.push(
          `${item.meterType === 'ELECTRICITY' ? 'Điện' : 'Nước'}: ${err instanceof Error ? err.message : 'Lỗi lưu chỉ số'}`,
        );
      }
    }

    if (errors.length > 0) {
      const combined = errors.join(' • ');
      setRoomErrors((prev) => ({ ...prev, [row.room.id]: combined }));
      return { ok: false, savedCount, message: `Phòng ${row.room.roomCode}: ${combined}` };
    }

    setRoomErrors((prev) => {
      const next = { ...prev };
      delete next[row.room.id];
      return next;
    });
    return { ok: true, savedCount };
  };

  const handleSaveRoom = async (row: LiveMeterRoomRow) => {
    if (savingRoomId || isSavingAll) return;
    setSavingRoomId(row.room.id);
    setNotice('');
    setErrorMsg('');
    try {
      const res = await saveSingleRoom(row);
      if (res.savedCount > 0) {
        await live.invalidateRoomReadings([row.room.id]);
      }
      if (!res.ok) {
        setErrorMsg(res.message || `Không thể lưu chỉ số phòng ${row.room.roomCode}.`);
      } else if (res.savedCount === 0) {
        setErrorMsg(`Vui lòng nhập chỉ số điện hoặc nước mới cho phòng ${row.room.roomCode}.`);
      } else {
        setNotice(`Đã lưu ${res.savedCount} chỉ số cho phòng ${row.room.roomCode} kỳ ${billingMonth}.`);
      }
    } finally {
      setSavingRoomId(null);
    }
  };

  const handleSaveAllEntered = async () => {
    if (savingRoomId || isSavingAll) return;
    const targets = live.rows.filter((row) => {
      if (row.lockedInvoice) return false;
      const d = getDraft(row.room.id);
      return Boolean(d.electricValue.trim() || d.waterValue.trim());
    });
    if (targets.length === 0) {
      setErrorMsg('Chưa có phòng nào được nhập chỉ số mới để lưu.');
      return;
    }

    setIsSavingAll(true);
    setNotice('');
    setErrorMsg('');
    const touchedIds: string[] = [];
    const failures: string[] = [];
    let totalSavedReadings = 0;

    try {
      for (const row of targets) {
        const res = await saveSingleRoom(row);
        if (res.savedCount > 0) {
          touchedIds.push(row.room.id);
          totalSavedReadings += res.savedCount;
        }
        if (!res.ok && res.message) {
          failures.push(res.message);
        }
      }
      if (touchedIds.length > 0) {
        await live.invalidateRoomReadings(touchedIds);
      }
      if (totalSavedReadings > 0) {
        setNotice(`Đã lưu ${totalSavedReadings} chỉ số cho ${touchedIds.length} phòng kỳ ${billingMonth}.`);
      }
      if (failures.length > 0) {
        setErrorMsg(`Một số phòng lưu thất bại: ${failures.join(' | ')}`);
      }
    } finally {
      setIsSavingAll(false);
    }
  };

  const enteredCount = useMemo(
    () =>
      live.rows.filter((row) => {
        if (row.lockedInvoice) return false;
        const d = getDraft(row.room.id);
        return Boolean(d.electricValue.trim() || d.waterValue.trim());
      }).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [live.rows, drafts],
  );

  if (live.propertiesQuery.isLoading) {
    return <Loading message="Đang tải danh sách khu trọ..." />;
  }

  if (live.propertiesQuery.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-white p-6 text-center text-xs text-rose-700 space-y-3"
      >
        <p>{live.propertiesQuery.error?.message || 'Không thể tải danh sách khu trọ.'}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => void live.propertiesQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  if (live.properties.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-text-muted">
        Bạn chưa có khu trọ nào để ghi nhận chỉ số điện nước.
      </div>
    );
  }

  const isBusy = Boolean(savingRoomId) || isSavingAll;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="meters-property" className="text-xs font-semibold text-text-secondary">
              Khu trọ:
            </label>
            <select
              id="meters-property"
              value={selectedPropertyId ?? ''}
              onChange={(event) => {
                setSelectedPropertyId(event.target.value);
                setDrafts({});
                setRoomErrors({});
                setNotice('');
                setErrorMsg('');
              }}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-text-primary focus:border-brand-500 focus:outline-none"
            >
              {live.properties.map((prop) => (
                <option key={prop.id} value={prop.id}>
                  {prop.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="meters-billing-month" className="text-xs font-semibold text-text-secondary">
              Kỳ tháng:
            </label>
            <input
              id="meters-billing-month"
              type="month"
              value={billingMonth}
              onChange={(event) => {
                setBillingMonth(event.target.value);
                setDrafts({});
                setRoomErrors({});
                setNotice('');
                setErrorMsg('');
              }}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Tìm mã phòng, khách thuê..."
              className="h-9 w-52 rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isBusy}
            onClick={() => void live.refetchAll()}
          >
            <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            Làm mới
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={isBusy || enteredCount === 0}
            isLoading={isSavingAll}
            onClick={() => void handleSaveAllEntered()}
          >
            <Save className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Lưu tất cả phòng đã nhập ({enteredCount})
          </Button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {live.roomsQuery.isLoading || live.activeContractsQuery.isLoading ? (
        <Loading message="Đang tải phòng có hợp đồng ACTIVE..." />
      ) : live.roomsQuery.isError || live.activeContractsQuery.isError ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 text-xs text-rose-700">
          {live.roomsQuery.error?.message || live.activeContractsQuery.error?.message}
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-text-muted">
          Không có phòng nào đang có hợp đồng ACTIVE trong khu trọ này.
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  <th className="px-4 py-3">Phòng &amp; Khách thuê</th>
                  <th className="px-4 py-3">
                    <span className="inline-flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                      Điện (kWh)
                    </span>
                  </th>
                  <th className="px-4 py-3">
                    <span className="inline-flex items-center gap-1">
                      <Droplets className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                      Nước (m³)
                    </span>
                  </th>
                  <th className="px-4 py-3">Trạng thái kỳ {billingMonth}</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const draft = getDraft(row.room.id);
                  const isLocked = Boolean(row.lockedInvoice);
                  const rowErr = roomErrors[row.room.id];
                  const isRowSaving = savingRoomId === row.room.id;

                  return (
                    <tr key={row.room.id} className="align-top hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 space-y-1">
                        <div className="font-heading text-sm font-bold text-text-primary">
                          Phòng {row.room.roomCode}
                        </div>
                        <div className="text-[11px] text-text-muted">
                          {row.contract.tenant?.fullName ?? 'Người thuê RentMate'}
                        </div>
                        {rowErr && (
                          <div className="text-[11px] font-medium text-rose-600">{rowErr}</div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 space-y-2">
                        <div className="text-[11px] text-text-muted">
                          Kỳ trước:{' '}
                          <strong className="tabular-nums text-text-primary">
                            {row.prevElectric !== null ? `${row.prevElectric} kWh` : '—'}
                          </strong>
                          {row.currentElectric && (
                            <span className="ml-2 font-semibold text-emerald-700">
                              Đã lưu: {row.currentElectric.currentValue}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            step="0.001"
                            disabled={isLocked || isBusy}
                            value={draft.electricValue}
                            onChange={(event) =>
                              updateDraft(row.room.id, { electricValue: event.target.value })
                            }
                            placeholder={row.prevElectric !== null ? `>= ${row.prevElectric}` : 'Nhập số điện'}
                            aria-label={`Chỉ số điện phòng ${row.room.roomCode}`}
                            className="h-8 w-28 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold tabular-nums focus:border-brand-500 focus:outline-none disabled:bg-slate-100"
                          />
                          <OptionalPhotoButton
                            label="Ảnh điện"
                            file={draft.electricPhoto}
                            disabled={isLocked || isBusy}
                            onSelect={(file) => updateDraft(row.room.id, { electricPhoto: file })}
                            onError={(msg) =>
                              setRoomErrors((prev) => ({ ...prev, [row.room.id]: msg }))
                            }
                          />
                        </div>
                        {row.currentElectric?.photoUrl && (
                          <a
                            href={row.currentElectric.photoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-[11px] font-semibold text-brand-500 hover:underline"
                          >
                            Xem ảnh điện đã lưu
                          </a>
                        )}
                      </td>

                      <td className="px-4 py-3.5 space-y-2">
                        <div className="text-[11px] text-text-muted">
                          Kỳ trước:{' '}
                          <strong className="tabular-nums text-text-primary">
                            {row.prevWater !== null ? `${row.prevWater} m³` : '—'}
                          </strong>
                          {row.currentWater && (
                            <span className="ml-2 font-semibold text-emerald-700">
                              Đã lưu: {row.currentWater.currentValue}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            step="0.001"
                            disabled={isLocked || isBusy}
                            value={draft.waterValue}
                            onChange={(event) =>
                              updateDraft(row.room.id, { waterValue: event.target.value })
                            }
                            placeholder={row.prevWater !== null ? `>= ${row.prevWater}` : 'Nhập số nước'}
                            aria-label={`Chỉ số nước phòng ${row.room.roomCode}`}
                            className="h-8 w-28 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold tabular-nums focus:border-brand-500 focus:outline-none disabled:bg-slate-100"
                          />
                          <OptionalPhotoButton
                            label="Ảnh nước"
                            file={draft.waterPhoto}
                            disabled={isLocked || isBusy}
                            onSelect={(file) => updateDraft(row.room.id, { waterPhoto: file })}
                            onError={(msg) =>
                              setRoomErrors((prev) => ({ ...prev, [row.room.id]: msg }))
                            }
                          />
                        </div>
                        {row.currentWater?.photoUrl && (
                          <a
                            href={row.currentWater.photoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-[11px] font-semibold text-brand-500 hover:underline"
                          >
                            Xem ảnh nước đã lưu
                          </a>
                        )}
                      </td>

                      <td className="px-4 py-3.5 space-y-1.5">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Đã phát hành HĐ
                          </span>
                        ) : row.readingsLoading ? (
                          <div className="text-[11px] text-text-muted">Đang tải chỉ số kỳ trước...</div>
                        ) : row.readingsError ? (
                          <div className="text-[11px] font-medium text-rose-600">
                            Lỗi tải chỉ số: {row.readingsError}
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {row.currentElectric ? (
                              <div className="text-[11px] font-medium text-emerald-700">
                                Điện đã chốt ({row.currentElectric.currentValue} kWh)
                              </div>
                            ) : (
                              <div className="text-[11px] text-text-muted">Chưa có số điện</div>
                            )}
                            {row.currentWater ? (
                              <div className="text-[11px] font-medium text-emerald-700">
                                Nước đã chốt ({row.currentWater.currentValue} m³)
                              </div>
                            ) : (
                              <div className="text-[11px] font-medium text-amber-700">
                                Chưa có số nước — sẽ áp dụng tạm tính 5m³ khi lập hóa đơn
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            isLocked ||
                            isBusy ||
                            (!draft.electricValue.trim() && !draft.waterValue.trim())
                          }
                          isLoading={isRowSaving}
                          onClick={() => void handleSaveRoom(row)}
                        >
                          <Save className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                          Lưu phòng
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
