
export type FragranceConcentration =
  | 'EDT'
  | 'EDP'
  | 'PARFUM'
  | 'EXTRAIT'
  | 'COLOGNE'
  | 'OTHER';

export type FragranceGender = 'MEN' | 'WOMEN' | 'UNISEX';

export type NoteCategory = 'TOP' | 'MIDDLE' | 'BASE';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  _count?: {
    fragrances: number;
  };
}

export interface Note {
  id: string;
  name: string;
  slug: string;
  _count?: {
    fragrances: number;
  };
}

export interface FragranceNote {
  fragranceId: string;
  noteId: string;
  category: NoteCategory;
  note: Note;
}

export interface Fragrance {
  id: string;
  brandId: string;
  name: string;
  slug: string;
  concentration: FragranceConcentration;
  gender: FragranceGender;
  releaseYear: number | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  brand: Brand;
  notes: FragranceNote[];
}

export interface PaginatedFragrances {
  data: Fragrance[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface FragranceFilters {
  q?: string;
  brandId?: string;
  concentration?: FragranceConcentration | '';
  gender?: FragranceGender | '';
  noteId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'newest' | 'releaseYear';
}
