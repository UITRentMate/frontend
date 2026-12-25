export type AmenityScope = 'PROPERTY' | 'ROOM' | 'BOTH';

export interface AmenityItem {
  id: string;
  name: string;
  scope: AmenityScope;
}

export interface AmenitiesListResponse {
  items: AmenityItem[];
}
