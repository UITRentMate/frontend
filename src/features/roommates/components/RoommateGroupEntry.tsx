import { useState } from 'react';
import type { FormEvent } from 'react';
import { KeyRound, LogIn, Plus, Users } from 'lucide-react';

import Button from '@/components/ui/Button';

import { ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE } from '../groupConstants';
import type { RoommateGroupEntryProps } from '../types';
import { isGroupCode, normalizeGroupCode } from '../utils/groupValidation';
import { RoommateGroupForm } from './RoommateGroupForm';

const CARD_CLASS = 'flex min-w-0 flex-col gap-5 rounded-lg border bg-surface-card p-5 shadow-soft-xs sm:p-6';
const ICON_CLASS = 'grid size-9 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500';

export function RoommateGroupEntry({ isPending, showSampleCode, onSubmit, pendingAction, error, onClearError }: RoommateGroupEntryProps) {
  const [code, setCode] = useState('');
  const [hasSubmittedCode, setHasSubmittedCode] = useState(false);
  const isJoining = isPending && pendingAction?.type === 'join';
  const invalidCode = hasSubmittedCode && !isGroupCode(normalizeGroupCode(code));
  const joinError = invalidCode ? 'Nhập mã theo định dạng RM-GRP-XXX.' : pendingAction?.type === 'join' ? error : undefined;

  function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmittedCode(true);
    const normalizedCode = normalizeGroupCode(code);
    if (isPending || !isGroupCode(normalizedCode)) return;
    onSubmit({ type: 'join', code: normalizedCode });
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section className="mx-auto max-w-lg text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-pill border border-brand-100 bg-brand-50 text-brand-500">
          <Users aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-xl font-bold">Bạn chưa tham gia nhóm ở ghép</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Nhập mã mời của bạn bè hoặc tạo nhóm để cùng tìm chỗ ở phù hợp.
        </p>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
        <section className={`${CARD_CLASS} border-border-subtle`}>
          <header className="flex items-start gap-3">
            <span className={ICON_CLASS}><KeyRound aria-hidden="true" className="size-4" /></span>
            <div>
              <h2 className="font-heading text-base font-bold">Tham gia nhóm có sẵn</h2>
              <p className="mt-1 text-sm text-text-secondary">Nhập mã mời do thành viên nhóm chia sẻ để tham gia.</p>
            </div>
          </header>
          <form onSubmit={handleJoin} noValidate className="flex flex-1 flex-col gap-4">
            <div>
              <label htmlFor="roommate-invite-code" className="text-sm font-semibold">Mã nhóm ở ghép</label>
              <input
                id="roommate-invite-code"
                className="mt-1.5 min-h-11 w-full rounded-sm border border-border-subtle px-3 font-mono text-sm uppercase outline-none placeholder:text-text-muted focus:border-brand-400 focus:ring-2 focus:ring-brand-100 aria-invalid:border-danger"
                placeholder="RM-GRP-XXX"
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
                disabled={isPending}
                required
                value={code}
                aria-invalid={joinError ? true : undefined}
                aria-describedby={joinError ? 'roommate-invite-error' : undefined}
                onChange={(event) => {
                  setCode(event.target.value);
                  onClearError?.();
                }}
              />
              {joinError && <p id="roommate-invite-error" role="alert" className="mt-1 text-sm text-danger">{joinError}</p>}
              {showSampleCode && (
                <button type="button" disabled={isPending}
                  onClick={() => {
                    setCode(ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE);
                    onClearError?.();
                  }}
                  className="mt-3 cursor-pointer rounded-sm text-xs font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50">
                  Dùng mã nhóm mẫu {ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE}
                </button>
              )}
            </div>
            <Button type="submit" variant="outline" isLoading={isJoining} disabled={isPending} className="mt-auto min-h-11 w-full gap-2">
              {!isJoining && <LogIn aria-hidden="true" className="size-4" />}
              Tham gia nhóm
            </Button>
          </form>
        </section>

        <section className={`${CARD_CLASS} border-brand-200`}>
          <header className="flex items-start gap-3">
            <span className={ICON_CLASS}><Plus aria-hidden="true" className="size-5" /></span>
            <div>
              <h2 className="font-heading text-base font-bold">Tạo nhóm ở ghép mới</h2>
              <p className="mt-1 text-sm text-text-secondary">Thống nhất khu vực, ngân sách và mục tiêu tìm phòng của nhóm.</p>
            </div>
          </header>
          <RoommateGroupForm
            isPending={isPending}
            isSaving={isPending && pendingAction?.type === 'create'}
            error={pendingAction?.type === 'create' ? error : undefined}
            onClearError={onClearError}
            onSave={(fields) => onSubmit({ type: 'create', fields })}
          />
        </section>
      </div>
    </div>
  );
}
