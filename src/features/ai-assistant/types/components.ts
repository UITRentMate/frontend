import type { AiRoomSearchResponse, SuggestedLink } from './index';

export interface AiChatEntry {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  degraded?: boolean;
  suggestedLinks?: SuggestedLink[];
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
