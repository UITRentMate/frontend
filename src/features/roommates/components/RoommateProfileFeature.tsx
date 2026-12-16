import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, Eye, ListFilter, Save, SlidersHorizontal, TextQuote } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';

import { useRoommateProfile, useSaveRoommateProfile } from '../hooks/useRoommateProfile';
import { EMPTY_ROOMMATE_PROFILE } from '../profileOptions';
import type { RoommateProfileEditorProps, RoommateProfileErrors, RoommateProfileForm } from '../types';
import { validateRoommateProfile } from '../utils/profileValidation';
import { RoommateProfileHabitFields, RoommateProfileIntroduction } from './RoommateProfileAboutFields';
import { RoommateProfileBasicFields } from './RoommateProfileBasicFields';
import { RoommateProfilePreview } from './RoommateProfilePreview';
import { RefreshWarningBanner } from './RoommatesBanners';

const CARD_CLASS = 'rounded-lg border border-border-subtle bg-surface-card p-4 shadow-soft-xs sm:p-6';
const SECTION_ICON_CLASS = 'grid size-9 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500';
const SECTION_TITLE_CLASS = 'font-heading text-base font-bold sm:text-lg';
const LINK_CLASS = 'rounded-sm text-text-muted hover:text-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

function RoommateProfileEditor({ savedProfile }: RoommateProfileEditorProps) {
  const save = useSaveRoommateProfile();
  const [draft, setDraft] = useState(savedProfile ?? EMPTY_ROOMMATE_PROFILE);
  const [errors, setErrors] = useState<RoommateProfileErrors>({});
  const isMatchingEnabled = draft.isMatchingEnabled;

  function handleChange<K extends keyof RoommateProfileForm>(field: K, value: RoommateProfileForm[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (save.isSuccess || save.isError) save.reset();
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending) return;
    const nextErrors = validateRoommateProfile(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const form = event.currentTarget;
      requestAnimationFrame(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input')?.focus();
      });
      return;
    }
    save.mutate(draft, { onSuccess: (profile) => setDraft(profile) });
  }

  function handleDiscard() {
    setDraft(savedProfile ?? EMPTY_ROOMMATE_PROFILE);
    setErrors({});
    save.reset();
  }

  return (
    <form onSubmit={handleSave} noValidate className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Hồ sơ tìm người ở ghép</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Chia sẻ sở thích, tính cách và thói quen sinh hoạt để tìm người ở chung phù hợp.
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-card px-4 py-3 shadow-soft-xs sm:w-72 sm:shrink-0">
          <div>
            <p className="text-xs font-semibold text-text-muted">Trạng thái hồ sơ</p>
            <p className="mt-1 text-sm font-bold text-brand-600">{isMatchingEnabled ? 'Đang bật tìm bạn ở ghép' : 'Đang tạm ẩn hồ sơ'}</p>
            <p id="roommate-matching-help" className="mt-1 text-xs text-text-muted">Trạng thái được áp dụng khi lưu.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isMatchingEnabled}
            aria-label="Bật tìm bạn ở ghép"
            aria-describedby="roommate-matching-help"
            disabled={save.isPending}
            onClick={() => handleChange('isMatchingEnabled', !isMatchingEnabled)}
            className={`inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-pill p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50 ${isMatchingEnabled ? 'bg-brand-500' : 'bg-text-muted'}`}
          >
            <span className={`grid size-5 place-items-center rounded-pill bg-surface-card text-brand-500 shadow-soft-xs transition-transform ${isMatchingEnabled ? 'translate-x-5' : 'translate-x-0'}`}>
              {isMatchingEnabled && <Check aria-hidden="true" className="size-3.5" />}
            </span>
          </button>
        </div>
      </header>

      <button
        type="button"
        onClick={() => document.getElementById('roommate-profile-preview')?.scrollIntoView({ behavior: 'smooth' })}
        className={`${LINK_CLASS} inline-flex cursor-pointer items-center gap-2 text-sm font-semibold lg:hidden`}
      >
        <Eye aria-hidden="true" className="size-4 text-brand-500" />
        Xem trước hồ sơ
      </button>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(18rem,1fr)]">
        <div className="min-w-0 space-y-5">
          <fieldset disabled={save.isPending} className="min-w-0 space-y-5">
            <section className={CARD_CLASS} aria-labelledby="roommate-basic-title">
              <div className="mb-5 flex items-center gap-3 border-b border-border-subtle pb-4">
                <span className={SECTION_ICON_CLASS}><SlidersHorizontal aria-hidden="true" className="size-4" /></span>
                <h2 id="roommate-basic-title" className={SECTION_TITLE_CLASS}>Điều kiện cơ bản</h2>
              </div>
              <RoommateProfileBasicFields draft={draft} errors={errors} onChange={handleChange} />
            </section>
            <section className={CARD_CLASS} aria-labelledby="roommate-habit-edit-title">
              <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
                <span className={SECTION_ICON_CLASS}><ListFilter aria-hidden="true" className="size-4" /></span>
                <div>
                  <h2 id="roommate-habit-edit-title" className={SECTION_TITLE_CLASS}>Thói quen sinh hoạt</h2>
                  <p className="mt-1 text-sm text-text-muted">Chọn phương án gần nhất với cách sinh hoạt của bạn.</p>
                </div>
              </div>
              <RoommateProfileHabitFields draft={draft} errors={errors} onChange={handleChange} />
            </section>
            <section className={CARD_CLASS} aria-labelledby="roommate-intro-title">
              <div className="mb-5 flex items-start gap-3 border-b border-border-subtle pb-4">
                <span className={SECTION_ICON_CLASS}><TextQuote aria-hidden="true" className="size-4" /></span>
                <div>
                  <h2 id="roommate-intro-title" className={SECTION_TITLE_CLASS}>Sở thích và giới thiệu</h2>
                  <p className="mt-1 text-sm text-text-muted">Bạn có thể bỏ trống những thông tin chưa muốn chia sẻ.</p>
                </div>
              </div>
              <RoommateProfileIntroduction draft={draft} errors={errors} onChange={handleChange} />
            </section>
          </fieldset>

          {Object.values(errors).some(Boolean) && (
            <p role="alert" className="rounded-md border border-danger-border bg-danger-soft px-4 py-3 text-sm">
              Vui lòng kiểm tra các trường được đánh dấu.
            </p>
          )}
          {save.isError && (
            <p role="alert" className="rounded-md border border-danger-border bg-danger-soft px-4 py-3 text-sm">
              {save.error.message}
            </p>
          )}
          <div role="status" className={save.isSuccess
            ? 'rounded-md border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-secondary-700'
            : 'sr-only'}
          >
            {save.isSuccess && 'Đã lưu hồ sơ trong phiên trình duyệt.'}
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" disabled={save.isPending} onClick={handleDiscard}>Hủy thay đổi</Button>
            <Button type="submit" isLoading={save.isPending} className="gap-2">
              {!save.isPending && <Save aria-hidden="true" className="size-4" />}
              Lưu hồ sơ
            </Button>
          </div>
        </div>
        <RoommateProfilePreview draft={draft} />
      </div>
    </form>
  );
}

export function RoommateProfileFeature() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const profile = useRoommateProfile();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const hasSession = Boolean(isAuthenticated && user?.id);

  return (
    <div className="space-y-5 pb-8 sm:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium sm:text-sm">
        <nav aria-label="Điều hướng trang">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to={ROUTES.HOME} className={LINK_CLASS}>Trang chủ</Link></li>
            <li className="flex items-center gap-2">
              <ChevronRight aria-hidden="true" className="size-3 text-text-muted" />
              <Link to={ROUTES.ROOMMATES} className={LINK_CLASS}>Tìm người ở ghép</Link>
            </li>
            <li aria-current="page" className="flex items-center gap-2 font-semibold">
              <ChevronRight aria-hidden="true" className="size-3 text-text-muted" />
              Hồ sơ của tôi
            </li>
          </ol>
        </nav>
        <Link to={ROUTES.ROOMMATES} className={`${LINK_CLASS} inline-flex items-center gap-1.5`}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Về danh sách
        </Link>
      </div>
      {(isAuthLoading || profile.isLoading) && <Loading message="Đang tải hồ sơ của bạn..." />}
      {!isAuthLoading && !hasSession && (
        <EmptyState
          title="Vui lòng đăng nhập lại"
          description="Phiên đăng nhập chưa hợp lệ để xem hoặc chỉnh sửa hồ sơ ở ghép."
          actionLabel="Đăng nhập"
          onAction={() => navigate(ROUTES.LOGIN)}
        />
      )}
      {!isAuthLoading && hasSession && profile.isError && profile.data !== undefined && (
        <RefreshWarningBanner isFetching={profile.isFetching} onRetry={() => void profile.refetch()} />
      )}
      {!isAuthLoading && hasSession && profile.isError && profile.data === undefined && (
        <EmptyState title="Chưa thể tải hồ sơ" description={profile.error.message}
          actionLabel="Thử lại" onAction={() => void profile.refetch()} />
      )}
      {!isAuthLoading && hasSession && profile.data !== undefined && (
        <RoommateProfileEditor savedProfile={profile.data} />
      )}
    </div>
  );
}
