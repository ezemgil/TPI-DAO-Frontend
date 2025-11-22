import apiClient from '../client';
import { Receta, CreateRecetaDTO, UpdateRecetaDTO, RecetaFilters } from '../types/receta';

export const recetasApi = {
  // GET /api/v1/recetas/
  getAll: async (filters?: RecetaFilters): Promise<Receta[]> => {
    const response = await apiClient.get<Receta[]>('/recetas/', {
      params: {
        page: filters?.page || 1,
        per_page: filters?.per_page || 10,
        ...filters,
      },
    });
    return response.data;
  },

  // GET /api/v1/recetas/{id}
  getById: async (id: number): Promise<Receta> => {
    const response = await apiClient.get<Receta>(`/recetas/${id}`);
    return response.data;
  },

  // POST /api/v1/recetas/
  create: async (data: CreateRecetaDTO): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/recetas/', data);
    return response.data;
  },

  // PUT /api/v1/recetas/{id}
  update: async (id: number, data: UpdateRecetaDTO): Promise<{ updated: number }> => {
    const response = await apiClient.put<{ updated: number }>(`/recetas/${id}`, data);
    return response.data;
  },

  // DELETE /api/v1/recetas/{id}
  delete: async (id: number): Promise<{ deleted: number }> => {
    const response = await apiClient.delete<{ deleted: number }>(`/recetas/${id}`);
    return response.data;
  },
};
