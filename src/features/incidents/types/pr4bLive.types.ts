export type IncidentScopeMode = 'room' | 'property';

export interface IncidentPreviewItem {
  key: string;
  file: File;
  url: string;
}

export interface IncidentActiveTargetOption {
  id: string;
  label: string;
  sublabel: string;
}
