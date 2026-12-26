import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';

import { Button, EmptyState, Loading } from '@/components/ui';
import {
  useMyRoommateProfileApi,
  useRoommateProfileMutations,
} from '@/features/roommate-matching-api/hooks/useRoommateMatching';
import type {
  CookingFrequency,
  NoiseLevel,
  PreferredGender,
  RoommateGender,
  RoommateProfileStatus,
  SleepSchedule,
} from '@/features/roommate-matching-api/types';
import { ROUTES } from '@/routes/paths';
import { isApiNotFoundError } from '@/utils/contractValidators';

export function RoommateProfileFeature() {
  const profileQuery = useMyRoommateProfileApi();
  const { upsertProfile, updateVisibility } = useRoommateProfileMutations();

  const [gender, setGender] = useState<RoommateGender>('MALE');
  const [preferredGender, setPreferredGender] = useState<PreferredGender>('ANY');
  const [districtKeyword, setDistrictKeyword] = useState('');
  const [maxBudget, setMaxBudget] = useState('3500000');
  const [sleepSchedule, setSleepSchedule] = useState<SleepSchedule>('FLEXIBLE');
  const [smoking, setSmoking] = useState(false);
  const [hasPets, setHasPets] = useState(false);
  const [cookingFrequency, setCookingFrequency] = useState<CookingFrequency>('OCCASIONALLY');
  const [noiseLevel, setNoiseLevel] = useState<NoiseLevel>('MODERATE');
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [hometown, setHometown] = useState('');
  const [bio, setBio] = useState('');
  const [status, setStatus] = useState<RoommateProfileStatus>('SEARCHING');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  useEffect(() => {
    const p = profileQuery.data;
    if (!p) return;
    setGender(p.gender);
    setPreferredGender(p.preferredGender);
    setDistrictKeyword(p.districtKeyword);
    setMaxBudget(String(p.maxBudget));
    setSleepSchedule(p.sleepSchedule);
    setSmoking(p.smoking);
    setHasPets(p.hasPets);
    setCookingFrequency(p.cookingFrequency);
    setNoiseLevel(p.noiseLevel);
    setUniversity(p.university ?? '');
    setMajor(p.major ?? '');
    setHometown(p.hometown ?? '');
    setBio(p.bio ?? '');
    setStatus(p.status);
  }, [profileQuery.data]);

  const handleToggleVisibility = async () => {
    if (!profileQuery.data) return;
    const nextStatus: RoommateProfileStatus =
      status === 'SEARCHING' ? 'PAUSED' : 'SEARCHING';
    setFeedback(null);
    try {
      await updateVisibility.mutateAsync({ status: nextStatus });
      setStatus(nextStatus);
      setFeedback({
        tone: 'success',
        message:
          nextStatus === 'SEARCHING'
            ? 'Hồ sơ đã bật hiển thị tìm bạn ở ghép.'
            : 'Đã tạm ẩn hồ sơ khỏi kết quả tìm kiếm.',
      });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể đổi trạng thái hiển thị.',
      });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    const budget = Number(maxBudget);
    if (!Number.isFinite(budget) || budget <= 0) {
      setFeedback({ tone: 'error', message: 'Ngân sách tối đa phải lớn hơn 0.' });
      return;
    }
    try {
      await upsertProfile.mutateAsync({
        gender,
        preferredGender,
        districtKeyword: districtKeyword.trim(),
        maxBudget: budget,
        sleepSchedule,
        smoking,
        hasPets,
        cookingFrequency,
        noiseLevel,
        university: university.trim() || null,
        major: major.trim() || null,
        hometown: hometown.trim() || null,
        bio: bio.trim() || null,
        status,
      });
      setFeedback({ tone: 'success', message: 'Đã lưu hồ sơ ở ghép thành công.' });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể lưu hồ sơ ở ghép.',
      });
    }
  };

  if (profileQuery.isLoading) {
    return <Loading message="Đang tải hồ sơ ở ghép của bạn..." />;
  }

  if (profileQuery.isError && !isApiNotFoundError(profileQuery.error)) {
    return (
      <EmptyState
        title="Không thể tải hồ sơ ở ghép"
        description={
          profileQuery.error instanceof Error
            ? profileQuery.error.message
            : 'Đã xảy ra lỗi khi tải hồ sơ. Vui lòng thử lại để tránh ghi đè dữ liệu hiện có.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void profileQuery.refetch();
        }}
      />
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5 py-4 sm:py-6">
      <div className="space-y-2">
        <Link
          to={ROUTES.ROOMMATES}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại tìm bạn ở ghép
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Hồ sơ ở ghép của tôi
          </h1>
          {profileQuery.data && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={updateVisibility.isPending}
              onClick={() => {
                void handleToggleVisibility();
              }}
            >
              {status === 'SEARCHING' ? 'Tạm ẩn hồ sơ' : 'Bật tìm kiếm'}
            </Button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.tone === 'error'
              ? 'border-danger-border bg-danger-soft text-danger'
              : 'border-success-border bg-success-soft text-secondary-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-border-subtle bg-white p-6 shadow-soft-xs text-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Giới tính *</span>
            <select
              value={gender}
              onChange={(event) => setGender(event.target.value as RoommateGender)}
              className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3"
            >
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Giới tính bạn cùng phòng *</span>
            <select
              value={preferredGender}
              onChange={(event) => setPreferredGender(event.target.value as PreferredGender)}
              className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3"
            >
              <option value="ANY">Bất kỳ</option>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Khu vực ưu tiên *</span>
            <input
              type="text"
              required
              value={districtKeyword}
              onChange={(event) => setDistrictKeyword(event.target.value)}
              placeholder="Ví dụ: Thủ Đức, Quận 9"
              className="h-10 w-full rounded-xl border border-border-subtle px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Ngân sách tối đa / tháng (VNĐ) *</span>
            <input
              type="number"
              required
              min={1}
              value={maxBudget}
              onChange={(event) => setMaxBudget(event.target.value)}
              className="h-10 w-full rounded-xl border border-border-subtle px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Giờ giấc sinh hoạt *</span>
            <select
              value={sleepSchedule}
              onChange={(event) => setSleepSchedule(event.target.value as SleepSchedule)}
              className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3"
            >
              <option value="EARLY">Ngủ sớm</option>
              <option value="FLEXIBLE">Linh hoạt</option>
              <option value="LATE">Thức khuya</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Tần suất nấu ăn *</span>
            <select
              value={cookingFrequency}
              onChange={(event) => setCookingFrequency(event.target.value as CookingFrequency)}
              className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3"
            >
              <option value="RARELY">Ít nấu</option>
              <option value="OCCASIONALLY">Thỉnh thoảng</option>
              <option value="FREQUENTLY">Thường xuyên</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Mức độ yên tĩnh *</span>
            <select
              value={noiseLevel}
              onChange={(event) => setNoiseLevel(event.target.value as NoiseLevel)}
              className="h-10 w-full rounded-xl border border-border-subtle bg-white px-3"
            >
              <option value="QUIET">Yên tĩnh</option>
              <option value="MODERATE">Vừa phải</option>
              <option value="LIVELY">Sôi nổi</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Trường đại học</span>
            <input
              type="text"
              value={university}
              onChange={(event) => setUniversity(event.target.value)}
              placeholder="VD: ĐH CNTT - ĐHQG TP.HCM"
              className="h-10 w-full rounded-xl border border-border-subtle px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Ngành học</span>
            <input
              type="text"
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              className="h-10 w-full rounded-xl border border-border-subtle px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-text-primary">Quê quán</span>
            <input
              type="text"
              value={hometown}
              onChange={(event) => setHometown(event.target.value)}
              className="h-10 w-full rounded-xl border border-border-subtle px-3"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={smoking}
              onChange={(event) => setSmoking(event.target.checked)}
              className="h-4 w-4 rounded"
            />
            <span>Có hút thuốc</span>
          </label>
          <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={hasPets}
              onChange={(event) => setHasPets(event.target.checked)}
              className="h-4 w-4 rounded"
            />
            <span>Nuôi thú cưng</span>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-semibold text-text-primary">Giới thiệu thêm</span>
          <textarea
            rows={4}
            maxLength={2000}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Chia sẻ thêm về thói quen sinh hoạt hoặc mong muốn..."
            className="w-full rounded-xl border border-border-subtle p-3"
          />
        </label>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="primary" size="sm" isLoading={upsertProfile.isPending}>
            <Save className="mr-1.5 h-4 w-4" />
            Lưu hồ sơ ở ghép
          </Button>
        </div>
      </form>
    </section>
  );
}

export default RoommateProfileFeature;
