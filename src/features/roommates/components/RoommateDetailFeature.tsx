import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Phone, UserPlus } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar, useToast } from '@/components/ui';
import {
  useRoommateCandidateDetailApi,
  useRoommateConnectionMutations,
  useRoommateConnectionsApi,
} from '@/features/roommate-matching-api/hooks/useRoommateMatching';
import type { LiveRoommateDetailProps } from '@/features/roommate-matching-api/types';
import {
  formatBudgetVnd,
  getCookingLabel,
  getGenderLabel,
  getNoiseLabel,
  getSleepLabel,
} from '@/features/roommate-matching-api/utils/liveFormatters';
import { ROUTES } from '@/routes/paths';

export function RoommateDetailFeature({ candidateId }: LiveRoommateDetailProps) {
  const navigate = useNavigate();
  const detailQuery = useRoommateCandidateDetailApi(candidateId);
  const connectionsQuery = useRoommateConnectionsApi(
    { direction: 'ALL', page: 1, pageSize: 50 },
    Boolean(detailQuery.data),
  );
  const { createConnection, acceptConnection } = useRoommateConnectionMutations();
  const toast = useToast();

  if (detailQuery.isLoading && !detailQuery.data) {
    return <Loading message="Đang tải thông tin ứng viên ở ghép..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <EmptyState
        title="Không tìm thấy hồ sơ ứng viên"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Hồ sơ có thể đã tạm ẩn hoặc mã ứng viên không hợp lệ.'
        }
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ROOMMATES)}
      />
    );
  }

  const candidate = detailQuery.data;
  const existingConn = (connectionsQuery.data?.items ?? []).find(
    (conn) =>
      conn.counterpart.profileId === candidate.id &&
      (conn.status === 'PENDING' || conn.status === 'ACCEPTED'),
  );
  const isAccepted = existingConn?.status === 'ACCEPTED';
  const isIncoming = existingConn?.status === 'PENDING' && existingConn.direction === 'RECEIVED';
  const isSent = existingConn?.status === 'PENDING' && existingConn.direction === 'SENT';

  const handleConnect = async () => {
    try {
      if (isIncoming && existingConn) {
        await acceptConnection.mutateAsync(existingConn.id);
        toast.success('Đã chấp nhận lời mời kết nối.');
        return;
      }
      await createConnection.mutateAsync({ receiverProfileId: candidate.id });
      toast.success('Đã gửi lời mời kết nối tới ứng viên.');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể gửi lời mời kết nối.',
      );
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-5 py-4 sm:py-6">
      <Link
        to={ROUTES.ROOMMATES}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại danh sách ở ghép
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border-subtle bg-white p-6 shadow-soft-xs">
        <div className="flex items-center gap-4">
          <UserAvatar
            name={candidate.displayName}
            avatarUrl={candidate.avatarUrl ?? undefined}
            sizeClassName="h-14 w-14 text-lg"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-2xl font-bold text-text-primary">
                {candidate.displayName}
              </h1>
              <Badge variant="success">{candidate.matchScore}% tương thích</Badge>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              {candidate.university || 'Sinh viên'}
              {candidate.major ? ` • ${candidate.major}` : ''}
              {candidate.hometown ? ` • Quê quán: ${candidate.hometown}` : ''}
            </p>
            {candidate.isPhoneUnlocked && candidate.phone && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-700">
                <Phone className="h-3.5 w-3.5" />
                {candidate.phone}
              </p>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant={isAccepted || isSent ? 'outline' : 'primary'}
          size="sm"
          disabled={isAccepted || isSent || createConnection.isPending || acceptConnection.isPending}
          isLoading={createConnection.isPending || acceptConnection.isPending}
          onClick={() => {
            void handleConnect();
          }}
        >
          <UserPlus className="mr-1.5 h-4 w-4" />
          {isAccepted
            ? 'Đã kết nối'
            : isIncoming
              ? 'Chấp nhận lời mời'
              : isSent
                ? 'Đã gửi lời mời'
                : 'Gửi lời mời kết nối'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="flex flex-col rounded-xl border border-border-subtle bg-white p-6 shadow-soft-xs">
          <h2 className="mb-4 text-base font-semibold tracking-tight text-text-primary">
            Tiêu chí & Thói quen
          </h2>
          <dl className="flex flex-1 flex-col justify-between divide-y divide-border-subtle/70 text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-text-muted">Giới tính / Mong muốn</dt>
              <dd className="text-right font-semibold text-text-primary">
                {getGenderLabel(candidate.gender)} / {getGenderLabel(candidate.preferredGender)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-text-muted">Khu vực ưu tiên</dt>
              <dd className="text-right font-semibold text-text-primary">{candidate.districtKeyword}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-text-muted">Ngân sách tối đa</dt>
              <dd className="text-right font-semibold tabular-nums text-text-primary">
                {formatBudgetVnd(candidate.maxBudget)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-text-muted">Giờ giấc sinh hoạt</dt>
              <dd className="text-right font-semibold text-text-primary">
                {getSleepLabel(candidate.sleepSchedule)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-text-muted">Nấu ăn / Độ ồn</dt>
              <dd className="text-right font-semibold text-text-primary">
                {getCookingLabel(candidate.cookingFrequency)} / {getNoiseLabel(candidate.noiseLevel)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-text-muted">Hút thuốc / Thú cưng</dt>
              <dd className="text-right font-semibold text-text-primary">
                {candidate.smoking ? 'Có hút thuốc' : 'Không hút thuốc'} /{' '}
                {candidate.hasPets ? 'Có thú cưng' : 'Không nuôi thú'}
              </dd>
            </div>
          </dl>
          {candidate.bio && (
            <div className="mt-4 border-t border-border-subtle pt-4 text-sm">
              <p className="text-text-muted">Giới thiệu bản thân</p>
              <p className="mt-1 whitespace-pre-wrap text-text-primary">{candidate.bio}</p>
            </div>
          )}
        </section>

        <section className="flex flex-col rounded-xl border border-border-subtle bg-white p-6 shadow-soft-xs">
          <h2 className="mb-4 text-base font-semibold tracking-tight text-text-primary">
            Điểm tương thích chi tiết ({candidate.matchScore}%)
          </h2>
          <div className="flex flex-1 flex-col justify-between gap-3 text-sm">
            {candidate.factors.map((factor) => (
              <div key={factor.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
                    {factor.matched && (
                      <CheckCircle2 className="h-4 w-4 text-secondary-500" />
                    )}
                    {factor.label}
                  </span>
                  <span className="font-semibold tabular-nums text-brand-600">
                    {factor.score}/{factor.maxScore}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-border-subtle">
                  <div
                    className={`h-full rounded-full ${
                      factor.matched ? 'bg-secondary-500' : 'bg-brand-400'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        factor.maxScore > 0 ? Math.round((factor.score / factor.maxScore) * 100) : 0,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

export default RoommateDetailFeature;
