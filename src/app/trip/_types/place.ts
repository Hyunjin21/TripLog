// src/app/trip/_types/place.ts
export type Place = {
  id: string;
  name: string;
  address?: string;
  category?: string;
  lat?: number;
  lng?: number;
  thumbnailUrl?: string;
};
