import { Link, generatePath } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MessageSquare } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';

import { useMessageDetail } from '../hooks/useMessageDetail';
import type { MessageDetailFeatureProps } from '../types';
import { MessageComposer } from './MessageComposer';
import { MessageDetailSidebar } from './MessageDetailSidebar';
import { MessageTimeline } from './MessageTimeline';

const LINK_CLASS = 'inline-flex items-center gap-1.5 rounded-xs text-brand-500 hover:text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

export const MessageDetailFeature = ({ id }: MessageDetailFeatureProps) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { detail, send, isSending } = useMessageDetail(id);

  const data = detail.data;
  const conversation = data?.conversation;
  const statusCode = (detail.error as Partial<ApiError> | null)?.statusCode;
  const isUnavailable = !id || statusCode === 404 || statusCode === 403;
  const showConversation = Boolean(data && conversation && !isUnavailable && statusCode !== 401);

  return (
    <div className="mx-auto max-w-[73rem] space-y-4">
      <div className="flex justify-end text-xs">
        <Link to={ROUTES.MESSAGES} className={`${LINK_CLASS} font-semibold`}>
          <ArrowLeft className="size-4" aria-hidden="true" /> Quay lại danh sách tin nhắn
        </Link>
      </div>

      <div className="grid h-[clamp(29rem,69svh,45rem)] overflow-hidden rounded-lg border border-brand-100 bg-surface-card md:grid-cols-[minmax(15rem,1fr)_minmax(0,2.05fr)]">
        <MessageDetailSidebar id={id} />

        <section className="flex min-h-0 min-w-0 flex-col bg-canvas/40" aria-label="Chi tiết cuộc trò chuyện">
          {showConversation && data && conversation ? (
            <>
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 bg-surface-card px-4 py-3 lg:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-pill bg-brand-500 text-sm font-bold text-surface-card lg:size-10">
                    {conversation.participantInitials}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h1 className="font-heading text-base font-bold [overflow-wrap:anywhere]">{conversation.participantName}</h1>
                      {data.participantRoleLabel && (
                        <span className="rounded-xs bg-brand-100 px-2 text-xs font-semibold text-brand-800">{data.participantRoleLabel}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
                      {conversation.roomShortLabel && <span className="font-semibold">{conversation.roomShortLabel}</span>}
                      {conversation.contractCode && <span className="before:mr-2 before:text-text-muted before:content-['·']">Hợp đồng {conversation.contractCode}</span>}
                      {data.incidentCode && <span className="text-warning-text before:mr-2 before:text-text-muted before:content-['·']">Sự cố {data.incidentCode}</span>}
                    </div>
                  </div>
                </div>
                {data.roomId && (
                  <Link
                    to={generatePath(ROUTES.ROOM_DETAIL, { id: encodeURIComponent(data.roomId) })}
                    className={`${LINK_CLASS} shrink-0 text-xs font-semibold`}
                  >
                    Xem phòng{data.roomLinkLabel && ` (${data.roomLinkLabel})`}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </header>

              {detail.isError && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2 border-b border-warning-border bg-warning-soft px-4 py-2 text-xs text-warning-text">
                  Chưa thể cập nhật nội dung cuộc trò chuyện.
                  <Button type="button" size="sm" variant="outline" isLoading={detail.isFetching} onClick={() => void detail.refetch()}>
                    Thử lại
                  </Button>
                </div>
              )}
              <MessageTimeline key={`timeline-${id}`} messages={data.messages} />
              <MessageComposer
                key={id}
                isSending={isSending}
                onSend={(payload) => send.mutateAsync({ conversationId: id, payload })}
              />
            </>
          ) : id && (isAuthLoading || detail.isLoading) ? (
            <div className="grid flex-1 place-items-center">
              <Loading message="Đang tải cuộc trò chuyện..." />
            </div>
          ) : !user?.id ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <MessageSquare className="size-7 text-brand-500" aria-hidden="true" />
              <h1 className="text-base font-bold">Vui lòng đăng nhập để xem cuộc trò chuyện</h1>
              <Link to={ROUTES.LOGIN} className={`${LINK_CLASS} text-sm font-semibold`}>
                Đăng nhập
              </Link>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <MessageSquare className="size-7 text-brand-500" aria-hidden="true" />
              <h1 className="text-base font-bold">
                {isUnavailable ? 'Không tìm thấy cuộc trò chuyện' : 'Chưa thể tải cuộc trò chuyện'}
              </h1>
              {isUnavailable ? (
                <Link to={ROUTES.MESSAGES} className={`${LINK_CLASS} text-sm font-semibold`}>
                  <ArrowLeft className="size-4" aria-hidden="true" /> Quay lại danh sách tin nhắn
                </Link>
              ) : (
                <Button type="button" variant="outline" isLoading={detail.isFetching} onClick={() => void detail.refetch()}>
                  Thử lại
                </Button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
