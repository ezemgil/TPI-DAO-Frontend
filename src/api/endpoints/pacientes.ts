import apiClient from '../client';
import { 
  Paciente, 
  CreatePacienteDTO, 
  UpdatePacienteDTO, 
  PacienteFilters,
  PaginatedResponse,
  CreateResponse,
  MutationResponse
} from '../types';

export const pacientesApi = {
  // GET /api/v1/pacientes/
  getAll: async (filters?: PacienteFilters): Promise<PaginatedResponse<Paciente>> => {
    const response = await apiClient.get<PaginatedResponse<Paciente>>('/pacientes/', {
      params: {
        page: filters?.page || 1,
        per_page: filters?.per_page || 10,
        ...filters,
      },
    });
    return response.data;
  },

  // GET /api/v1/pacientes/{id}
  getById: async (id: number): Promise<Paciente> => {
    const response = await apiClient.get<Paciente>(`/pacientes/${id}`);
    return response.data;
  },

  // POST /api/v1/pacientes/
  create: async (data: CreatePacienteDTO): Promise<number> => {
    const response = await apiClient.post<CreateResponse>('/pacientes/', data);
    return response.data.id;
  },

  // PUT /api/v1/pacientes/{id}
  update: async (id: number, data: UpdatePacienteDTO): Promise<MutationResponse> => {
    const response = await apiClient.put<MutationResponse>(`/pacientes/${id}`, data);
    return response.data;
  },

  // DELETE /api/v1/pacientes/{id}
  delete: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.delete<MutationResponse>(`/pacientes/${id}`);
    return response.data;
  },
};
