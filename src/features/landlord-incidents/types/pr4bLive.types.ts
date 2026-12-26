export interface LandlordIncidentDetailModalProps {
  ticketId: string | null;
  onClose: () => void;
}

export interface LandlordIncidentPreviewItem {
  key: string;
  file: File;
  url: string;
}
