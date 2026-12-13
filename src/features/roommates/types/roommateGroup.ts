export type RoommateGroupMode = 'account' | 'demo';

export interface RoommateGroupMember {
  id: string;
  name: string;
  affiliation?: string;
}

export interface RoommateGroupFields {
  name: string;
  area: string;
  budget: string;
  goal: string;
}

export interface RoommateGroupMessage {
  id: string;
  authorId: string;
  text: string;
  sentAt: string;
}

export interface RoommateGroup extends RoommateGroupFields {
  code: string;
  leaderId: string;
  createdAt: string;
  capacity: number;
  members: RoommateGroupMember[];
  messages: RoommateGroupMessage[];
}

export type RoommateGroupAction =
  | { type: 'create'; fields: RoommateGroupFields }
  | { type: 'edit'; fields: RoommateGroupFields }
  | { type: 'join'; code: string }
  | { type: 'transfer'; memberId: string }
  | { type: 'message'; text: string };

export interface RoommateGroupFormProps {
  initialFields?: RoommateGroupFields;
  isPending: boolean;
  isSaving?: boolean;
  error?: string;
  onSave: (fields: RoommateGroupFields) => void;
  onCancel?: () => void;
  onClearError?: () => void;
}

export interface RoommateGroupEntryProps {
  isPending: boolean;
  showSampleCode: boolean;
  onSubmit: (action: RoommateGroupAction) => void;
  pendingAction?: RoommateGroupAction;
  error?: string;
  onClearError?: () => void;
}

export interface RoommateGroupDashboardProps {
  group: RoommateGroup;
  userId: string;
  isPending: boolean;
  pendingAction?: RoommateGroupAction;
  onSubmit: (action: RoommateGroupAction, onSuccess?: () => void) => void;
  error?: string;
  onClearError?: () => void;
}

export interface RoommateGroupDiscussionProps {
  group: RoommateGroup;
  userId: string;
  isPending: boolean;
  error?: string;
  onClose: () => void;
  onSend: (text: string, onSuccess: () => void) => void;
  onClearError?: () => void;
}
