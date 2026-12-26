export type AdminReasonModalKind =
  | 'lock-user'
  | 'unlock-user'
  | 'warn-user'
  | 'lock-room'
  | 'unlock-room';

export interface AdminReasonDialogProps {
  isOpen: boolean;
  kind: AdminReasonModalKind;
  targetLabel: string;
  isPending: boolean;
  errorMessage: string;
  onClose: () => void;
  onSubmit: (value: string) => Promise<void>;
}

export interface AdminPaginationBarProps {
  page: number;
  totalPages: number;
  total: number;
  isFetching?: boolean;
  onChangePage: (nextPage: number) => void;
}

export interface AdminStatusBannerProps {
  tone: 'success' | 'error' | 'info' | 'warning';
  message: string;
  onDismiss?: () => void;
}

export interface AdminImageViewerModalProps {
  isOpen: boolean;
  title: string;
  imageUrl: string | null;
  onClose: () => void;
}

export interface AdminComplaintActionState {
  mode: 'request-evidence' | 'resolve-resolved' | 'resolve-rejected';
}

export interface AdminEvidenceRequestModalProps {
  isOpen: boolean;
  reporterId: string;
  reporterName: string;
  targetUserId: string | null;
  targetUserName: string | null;
  isPending: boolean;
  errorMessage: string;
  onClose: () => void;
  onSubmit: (recipientUserId: string, message: string) => Promise<void>;
}

export interface AdminResolveComplaintModalProps {
  isOpen: boolean;
  status: 'RESOLVED' | 'REJECTED';
  isPending: boolean;
  errorMessage: string;
  onClose: () => void;
  onSubmit: (resolution: string) => Promise<void>;
}

export interface AdminAuditDiffModalProps {
  logId: string | null;
  onClose: () => void;
}
