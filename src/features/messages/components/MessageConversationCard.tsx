import React from 'react';
import { ArrowRight } from 'lucide-react';

import { normalizeNonNegativeInt } from '@/utils/messageValidation';

import { MESSAGE_AVATAR_TONE_META } from '../constants';
import type { MessageConversationCardProps } from '../types';

export const MessageConversationCard: React.FC<MessageConversationCardProps> = ({
  conversation,
  onOpenConversation,
}) => {
  const toneMeta = Object.hasOwn(MESSAGE_AVATAR_TONE_META, conversation.avatarTone)
    ? MESSAGE_AVATAR_TONE_META[conversation.avatarTone]
    : MESSAGE_AVATAR_TONE_META.brand;

  const unreadCount = normalizeNonNegativeInt(conversation.unreadCount) ?? 0;
  const roomShortLabel = conversation.roomShortLabel?.trim() || '';
  const categoryBadgeLabel =
    conversation.categoryBadgeLabel?.trim() ||
    (conversation.category === 'ROOM_TOUR' ? 'Lịch hẹn xem phòng' : '');
  const contractCode = conversation.contractCode?.trim() || '';

  const showRoomPillInHeader = conversation.category !== 'ROOM_TOUR' && Boolean(roomShortLabel);
  const showRoomPillInSecondary = conversation.category === 'ROOM_TOUR' && Boolean(roomShortLabel);
  const hasHeaderMeta = Boolean(categoryBadgeLabel) || showRoomPillInHeader;
  const hasSecondaryMeta = Boolean(contractCode) || showRoomPillInSecondary;

  return (
    <article className="bg-surface-card border border-border-subtle rounded-lg px-5 py-4 sm:py-5 shadow-soft-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-shadow hover:shadow-soft-sm">
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <div className="relative shrink-0 mt-0.5">
          <div
            aria-hidden="true"
            className={`w-11 h-11 rounded-full font-heading font-bold text-sm flex items-center justify-center ${toneMeta.containerClassName}`}
          >
            {conversation.participantInitials}
          </div>
          {unreadCount > 0 && (
            <>
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-pill bg-danger border-2 border-surface-card"
              />
              <span className="sr-only">{unreadCount} tin nhắn chưa đọc</span>
            </>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug break-words">
              {conversation.participantName}
            </h2>

            {hasHeaderMeta && (
              <span aria-hidden="true" className="text-text-disabled">
                •
              </span>
            )}

            {categoryBadgeLabel && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-xs bg-warning-soft border border-warning-border text-warning-text text-xs font-semibold">
                {categoryBadgeLabel}
              </span>
            )}

            {showRoomPillInHeader && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-xs bg-brand-50 border border-brand-100 text-brand-600 text-xs font-semibold">
                {roomShortLabel}
              </span>
            )}
          </div>

          {hasSecondaryMeta && (
            <div className="flex flex-wrap items-center gap-1.5">
              {contractCode && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-xs bg-canvas border border-border-subtle text-brand-500 text-xs font-semibold">
                  Hợp đồng {contractCode}
                </span>
              )}
              {showRoomPillInSecondary && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-xs bg-brand-50 border border-brand-100 text-brand-600 text-xs font-semibold">
                  {roomShortLabel}
                </span>
              )}
            </div>
          )}

          <p
            className={`text-xs sm:text-sm leading-relaxed pt-0.5 break-words ${
              unreadCount > 0 ? 'font-medium text-text-primary' : 'text-text-secondary'
            }`}
          >
            {conversation.lastMessagePreview}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-border-subtle shrink-0">
        <span className="text-xs text-text-muted whitespace-nowrap">
          {conversation.lastMessageAt}
        </span>

        <button
          type="button"
          aria-label={`Mở cuộc trò chuyện với ${conversation.participantName}`}
          onClick={() => onOpenConversation(conversation)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-500 hover:text-brand-600 whitespace-nowrap cursor-pointer rounded-xs px-2 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>Mở cuộc trò chuyện</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};

export default MessageConversationCard;
