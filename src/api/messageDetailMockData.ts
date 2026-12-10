import type { ApiError } from '@/types/api.types';
import type {
  MessageConversationDetail,
  MessageConversationItem,
  MessageEntry,
  SendMessagePayload,
} from '@/types/message.types';

import { MOCK_MESSAGES } from './messagesMockData';

const FIRST_THREAD_ID = 'msg-thread-001';
const FIRST_THREAD_MESSAGES: MessageEntry[] = [
  {
    id: 'message-001',
    direction: 'outgoing',
    text: 'Chào anh, em muốn trao đổi về tình trạng vòi nước trong phòng bị rò rỉ ạ.',
    sentAt: '2027-03-12T10:20:00+07:00',
  },
  {
    id: 'message-002',
    direction: 'incoming',
    text: 'Anh đã nhận được thông tin về sự cố vòi nước rồi nhé.',
    sentAt: '2027-03-12T10:28:00+07:00',
  },
  {
    id: 'message-003',
    direction: 'outgoing',
    text: 'Anh cho em hỏi khi nào mình có thể trao đổi về lịch xử lý sự cố ạ?',
    sentAt: '2027-03-12T10:32:00+07:00',
  },
];
const MOCK_MESSAGE_DELAY = 300;
const sentMessages = new Map<string, Map<string, MessageEntry[]>>();

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
});

export function getMockMessageSummaries(userId: string): MessageConversationItem[] {
  const threads = sentMessages.get(userId);
  const updatedThreads = MOCK_MESSAGES.filter((thread) => threads?.has(thread.id))
    .map((thread) => {
      const lastMessage = threads?.get(thread.id)?.at(-1);
      if (!lastMessage) return { thread, sentAt: '' };

      const date = new Date(lastMessage.sentAt);
      return {
        sentAt: lastMessage.sentAt,
        thread: {
          ...thread,
          lastMessageAt: `${timeFormat.format(date)} · ${dateFormat.format(date)}`,
          lastMessagePreview: lastMessage.text || lastMessage.attachment?.name || '',
        },
      };
    })
    .sort((first, second) => second.sentAt.localeCompare(first.sentAt));

  return [
    ...updatedThreads.map(({ thread }) => thread),
    ...MOCK_MESSAGES.filter((thread) => !threads?.has(thread.id)),
  ];
}

export async function getMockMessageDetail(
  userId: string,
  id: string
): Promise<MessageConversationDetail> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_MESSAGE_DELAY));

  const original = MOCK_MESSAGES.find((thread) => thread.id === id);
  const conversation = getMockMessageSummaries(userId).find((thread) => thread.id === id);
  if (!original || !conversation) {
    const error: ApiError = { statusCode: 404, message: 'Không tìm thấy cuộc trò chuyện.' };
    throw error;
  }

  const isFirstThread = id === FIRST_THREAD_ID;
  const [time = '00:00', date = '12/03/2027'] = original.lastMessageAt.split(' · ');
  const [day, month, year] = date.split('/');

  return {
    conversation,
    participantRoleLabel: 'Chủ trọ',
    incidentCode: isFirstThread ? 'INC-2027-001' : undefined,
    roomId: isFirstThread ? 'room-1' : undefined,
    roomLinkLabel: isFirstThread ? 'B02' : undefined,
    messages: [
      ...(isFirstThread ? FIRST_THREAD_MESSAGES : []),
      {
        id: `${id}-initial`,
        direction: 'incoming',
        text: original.lastMessagePreview,
        sentAt: `${year}-${month}-${day}T${time}:00+07:00`,
      },
      ...(sentMessages.get(userId)?.get(id) ?? []),
    ],
  };
}

export async function sendMockMessage(
  userId: string,
  id: string,
  payload: SendMessagePayload
): Promise<MessageEntry> {
  await getMockMessageDetail(userId, id);
  const currentMessages = sentMessages.get(userId) ?? new Map<string, MessageEntry[]>();
  const message: MessageEntry = {
    id: crypto.randomUUID(),
    direction: 'outgoing',
    text: payload.text,
    sentAt: new Date().toISOString(),
    attachment: payload.file
      ? { name: payload.file.name, url: URL.createObjectURL(payload.file) }
      : undefined,
  };

  currentMessages.set(id, [...(currentMessages.get(id) ?? []), message]);
  sentMessages.set(userId, currentMessages);
  return message;
}
