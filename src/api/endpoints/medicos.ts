import apiClient from '../client';
import { 
  Medico, 
  CreateMedicoDTO, 
  UpdateMedicoDTO, 
  MedicoFilters,
  PaginatedResponse,
  CreateResponse,
  MutationResponse,
  Horario
} from '../types';

export const medicosApi = {
  // GET /api/v1/medicos/
  getAll: async (filters?: MedicoFilters): Promise<PaginatedResponse<Medico>> => {
    const response = await apiClient.get<PaginatedResponse<Medico>>('/medicos/', {
      params: {
        page: filters?.page || 1,
        per_page: filters?.per_page || 10,
        ...filters,
      },
    });
    return response.data;
  },

  // GET /api/v1/medicos/{id}
  getById: async (id: number): Promise<Medico> => {
    const response = await apiClient.get<Medico>(`/medicos/${id}`);
    return response.data;
  },

  // POST /api/v1/medicos/
  create: async (data: CreateMedicoDTO): Promise<number> => {
    const response = await apiClient.post<CreateResponse>('/medicos/', data);
    return response.data.id;
  },

  // PUT /api/v1/medicos/{id}
  update: async (id: number, data: UpdateMedicoDTO): Promise<MutationResponse> => {
    const response = await apiClient.put<MutationResponse>(`/medicos/${id}`, data);
    return response.data;
  },

  // DELETE /api/v1/medicos/{id}
  delete: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.delete<MutationResponse>(`/medicos/${id}`);
    return response.data;
  },

  // GET /api/v1/medicos/{id}/horarios
  getHorarios: async (id: number): Promise<Horario[]> => {
    const response = await apiClient.get<Horario[]>(`/medicos/${id}/horarios`);
    return response.data;
  },

  // POST /api/v1/medicos/{id}/foto
  uploadFoto: async (id: number, file: File): Promise<{ img_url: string; message: string }> => {
    const formData = new FormData();
    formData.append('foto', file);
    
    const response = await apiClient.post<{ img_url: string; message: string; public_id: string }>(
      `/medicos/${id}/foto`, 
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // DELETE /api/v1/medicos/{id}/foto
  deleteFoto: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/medicos/${id}/foto`);
    return response.data;
  },
};
