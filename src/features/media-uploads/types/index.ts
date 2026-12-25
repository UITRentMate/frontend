export interface PropertyCoverImageData {
  propertyId: string;
  coverImageUrl: string;
}

export interface PropertyCoverImageResponse {
  success: boolean;
  message: string;
  data: PropertyCoverImageData;
}

export interface BatchUploadSummary {
  totalRequested: number;
  succeeded: number;
  failed: number;
  remainingSlots: number;
}

export interface BatchUploadSuccessItem {
  index: number;
  originalName: string;
  size: number;
  id: string;
  url: string;
  publicId: string;
  sortOrder: number;
}

export interface BatchUploadFailureItem {
  index: number;
  originalName: string;
  size: number;
  code: string;
  message: string;
}

export interface BatchUploadResponse {
  success: boolean;
  summary: BatchUploadSummary;
  uploaded: BatchUploadSuccessItem[];
  failed: BatchUploadFailureItem[];
}

export interface DeleteRoomImageResponse {
  success: boolean;
  message: string;
}
