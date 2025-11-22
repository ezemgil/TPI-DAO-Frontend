import apiClient from '../client';
import { Especialidad, PaginatedResponse, CreateResponse, MutationResponse } from '../types';

export interface CreateEspecialidadDTO {
  nombre: string;
}

export interface UpdateEspecialidadDTO {
  nombre: string;
}

export const especialidadesApi = {
  // GET /api/v1/especialidades/
  getAll: async (page: number = 1, per_page: number = 100): Promise<PaginatedResponse<Especialidad>> => {
    const response = await apiClient.get<PaginatedResponse<Especialidad>>('/especialidades/', {
      params: { page, per_page },
    });
    return response.data;
  },

  // GET /api/v1/especialidades/{id}
  getById: async (id: number): Promise<Especialidad> => {
    const response = await apiClient.get<Especialidad>(`/especialidades/${id}`);
    return response.data;
  },

  // POST /api/v1/especialidades/
  create: async (data: CreateEspecialidadDTO): Promise<number> => {
    const response = await apiClient.post<CreateResponse>('/especialidades/', data);
    return response.data.id;
  },

  // PUT /api/v1/especialidades/{id}
  update: async (id: number, data: UpdateEspecialidadDTO): Promise<MutationResponse> => {
    const response = await apiClient.put<MutationResponse>(`/especialidades/${id}`, data);
    return response.data;
  },

  // DELETE /api/v1/especialidades/{id}
  delete: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.delete<MutationResponse>(`/especialidades/${id}`);
    return response.data;
  },
};
