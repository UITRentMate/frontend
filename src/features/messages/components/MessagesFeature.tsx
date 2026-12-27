import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, MessageSquare, Search } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import {
  useConversationMutations,
  useConversationsListApi,
} from '@/features/conversations-api/hooks/useConversations';
import type {
  ConversationCategory,
  ConversationRelatedType,
} from '@/features/conversations-api/types';
import {
  formatChatTime,
  getConversationCategoryLabel,
} from '@/features/conversations-api/utils/chatFormatters';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';

const CATEGORY_TABS: ReadonlyArray<{
  value: 'ALL' | ConversationCategory;
  label: string;
}> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'ROOM_TOUR', label: 'Xem phòng' },
  { value: 'ROOM_RENTAL', label: 'Thuê & Hợp đồng' },
  { value: 'ROOMMATE', label: 'Ở ghép' },
];

const VALID_RELATED_TYPES: readonly string[] = [
  'ROOM_INQUIRY',
  'VIEWING_APPOINTMENT',
  'RENTAL_REQUEST',
  'CONTRACT',
  'REPAIR_TICKET',
  'ROOMMATE_CONNECTION',
  'ROOMMATE_GROUP',
];

export function MessagesFeature() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [category, setCategory] = useState<'ALL' | ConversationCategory>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [openError, setOpenError] = useState<string | null>(null);

  const listQuery = useConversationsListApi({
    category: category === 'ALL' ? undefined : category,
    search,
    page,
    limit: 20,
  });
  const { openConversation } = useConversationMutations();
  const openConversationRef = useRef(openConversation.mutateAsync);

  useEffect(() => {
    openConversationRef.current = openConversation.mutateAsync;
  }, [openConversation.mutateAsync]);

  // Support deep links /messages?relatedType=...&relatedId=... and /messages?roomId=...
  const rawRelatedTypeParam = searchParams.get('relatedType')?.trim() ?? '';
  const rawRelatedIdParam = searchParams.get('relatedId')?.trim() ?? '';
  const rawRoomIdParam = searchParams.get('roomId')?.trim() ?? '';
  const useRoomInquiryFallback = !rawRelatedTypeParam && !rawRelatedIdParam && Boolean(rawRoomIdParam);
  const relatedTypeParam = useRoomInquiryFallback ? 'ROOM_INQUIRY' : rawRelatedTypeParam;
  const relatedIdParam = useRoomInquiryFallback ? rawRoomIdParam : rawRelatedIdParam;

  useEffect(() => {
    if (
      !relatedTypeParam ||
      !relatedIdParam ||
      !VALID_RELATED_TYPES.includes(relatedTypeParam) ||
      !isValidUuid(relatedIdParam)
    ) {
      return;
    }
    let cancelled = false;
    setOpenError(null);
    void openConversationRef
      .current({
        relatedType: relatedTypeParam as ConversationRelatedType,
        relatedId: relatedIdParam,
      })
      .then((detail) => {
        if (!cancelled) {
          navigate(ROUTES.MESSAGE_DETAIL.replace(':id', encodeURIComponent(detail.id)), {
            replace: true,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOpenError(
            err instanceof Error ? err.message : 'Không thể mở cuộc trò chuyện cho ngữ cảnh này.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [relatedTypeParam, relatedIdParam, navigate]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setSearch(trimmed.length > 0 ? trimmed : undefined);
    setPage(1);
  };

  if (listQuery.isLoading && !listQuery.data) {
    return <Loading message="Đang tải danh sách cuộc trò chuyện..." />;
  }

  if (listQuery.isError && !listQuery.data) {
    return (
      <EmptyState
        title="Không thể tải hộp thư tin nhắn"
        description={
          listQuery.error instanceof Error
            ? listQuery.error.message
            : 'Vui lòng thử lại sau.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void listQuery.refetch();
        }}
      />
    );
  }

  const data = listQuery.data;
  const items = data?.items ?? [];
  const totalUnread = data?.totalUnreadCount ?? 0;
  const pagination = data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <section className="mx-auto max-w-4xl space-y-5 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Tin nhắn nội bộ
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {totalUnread > 0
              ? `Bạn có ${totalUnread} tin nhắn chưa đọc trên toàn hệ thống.`
              : 'Tất cả cuộc trò chuyện đã được cập nhật theo thời gian thực.'}
          </p>
        </div>
      </div>

      {openError && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-semibold text-danger"
        >
          {openError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-white p-3 shadow-soft-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setCategory(tab.value);
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === tab.value
                  ? 'bg-brand-500 text-white'
                  : 'text-text-secondary hover:bg-canvas'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex min-w-[200px] items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm cuộc trò chuyện..."
              className="h-9 w-full rounded-xl border border-border-subtle bg-white pl-9 pr-3 text-xs focus:border-brand-500 focus:outline-none"
            />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Tìm
          </Button>
        </form>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Chưa có cuộc trò chuyện nào"
          description="Bạn có thể bắt đầu trò chuyện từ trang chi tiết phòng, hợp đồng, sự cố hoặc kết nối ở ghép."
          icon={<MessageSquare className="h-6 w-6" />}
        />
      ) : (
        <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-white shadow-soft-xs">
          {items.map((conv) => {
            const counterpart =
              conv.participants.find((p) => p.userId !== user?.id) ?? conv.participants[0];
            const displayName =
              conv.title || counterpart?.fullName || conv.metadata.propertyName || 'Cuộc trò chuyện';

            const fallbackPreview = [
              conv.metadata.roomCode ? `Phòng ${conv.metadata.roomCode}` : null,
              conv.metadata.propertyName,
            ]
              .filter(Boolean)
              .join(' • ');

            return (
              <Link
                key={conv.id}
                to={ROUTES.MESSAGE_DETAIL.replace(':id', encodeURIComponent(conv.id))}
                className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-canvas/50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar
                    name={displayName}
                    avatarUrl={counterpart?.avatarUrl ?? undefined}
                    sizeClassName="h-10 w-10 text-xs"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-text-primary">
                        {displayName}
                      </p>
                      <Badge variant="info">
                        {getConversationCategoryLabel(conv.category)}
                      </Badge>
                      {conv.isLocked && (
                        <Badge
                          variant="warning"
                          className="border-border-subtle bg-canvas text-text-secondary"
                        >
                          <Lock className="mr-1 h-3 w-3" />
                          Chỉ đọc
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-text-muted">
                      {conv.lastMessagePreview || fallbackPreview || 'Chưa có tin nhắn'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[11px] text-text-muted">
                    {formatChatTime(conv.lastMessageAt ?? conv.updatedAt)}
                  </span>
                  {conv.unreadCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[11px] font-semibold tabular-nums text-white">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <span>
            Trang {pagination.page}/{pagination.totalPages} ({pagination.total} hội thoại)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Trước
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            >
              Sau
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

export default MessagesFeature;
