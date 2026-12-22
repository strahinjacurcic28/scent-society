
import api from './axios';
import type {
  Brand,
  Note,
  Fragrance,
  FragranceFilters,
  PaginatedFragrances,
} from '../types/catalogue.types';

export const catalogueApi = {
  getBrands: async (): Promise<Brand[]> => {
    const response = await api.get<Brand[]>('/brands');
    return response.data;
  },

  getNotes: async (): Promise<Note[]> => {
    const response = await api.get<Note[]>('/notes');
    return response.data;
  },

  getFragrances: async (
    filters: FragranceFilters = {},
  ): Promise<PaginatedFragrances> => {
    const response = await api.get<PaginatedFragrances>('/fragrances', {
      params: filters,
    });

    return response.data;
  },

  getFragranceById: async (id: string): Promise<Fragrance> => {
    const response = await api.get<Fragrance>(`/fragrances/${id}`);
    return response.data;
  },
};
