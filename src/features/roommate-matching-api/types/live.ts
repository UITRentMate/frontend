export interface LiveRoommateDetailProps {
  candidateId: string;
}

export type LiveRoommateMainTab = 'candidates' | 'connections';

export type LiveRoommateConnectionTab = 'ALL' | 'RECEIVED' | 'SENT' | 'ACCEPTED';

export type LiveGroupConfirmAction =
  | { kind: 'leave' }
  | { kind: 'dissolve' }
  | { kind: 'remove'; memberId: string; memberName: string }
  | { kind: 'transfer'; profileId: string; memberName: string };
