import type {
  AiAssistantReference,
  AiPendingAction,
  AiRoomCard,
  AiRoomSearchResponse,
  SuggestedLink,
} from './index';

export interface AiChatEntry {
  id: string;
  serverId?: string;
  role: 'user' | 'assistant';
  content: string;
  degraded?: boolean;
  isStreaming?: boolean;
  references?: AiAssistantReference[];
  suggestedLinks?: SuggestedLink[];
  roomCards?: AiRoomCard[];
  pendingAction?: AiPendingAction | null;
}

export interface AiChatbotWidgetProps {
  className?: string;
}

export interface AiRoomSearchPanelProps {
  onSelectLink?: (path: string) => void;
  onResults?: (query: string, response: AiRoomSearchResponse) => void;
  onClear?: () => void;
}

export interface AiMatchExplanationCardProps {
  candidateProfileId: string;
}
