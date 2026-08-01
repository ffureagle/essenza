export type RatingValues = {
  similarity: number;
  longevity: number;
  sillage: number;
  value: number;
};

export type BottleVariant = 'square' | 'tall' | 'round';

export type DupePerfume = {
  id: string;
  brand: string;
  name: string;
  price: string;
  ratingCount: number;
  scores: RatingValues;
  imageUrl?: string;
  bottleColor: string;
  accentColor: string;
  bottleVariant: BottleVariant;
};

export type OriginalPerfume = {
  id: string;
  sourceProductId?: string;
  sourceUrl?: string;
  brand: string;
  name: string;
  family?: string;
  year?: number;
  concentration: string;
  gender: 'male' | 'female' | 'unisex' | 'unknown';
  description: string;
  notesText: string;
  imageUrl?: string;
  dupes: DupePerfume[];
  bottleColor: string;
  accentColor: string;
  bottleVariant: BottleVariant;
};
