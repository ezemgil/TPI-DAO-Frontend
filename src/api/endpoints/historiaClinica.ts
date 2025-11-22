import { apiClient } from '../client';
import { 
  HistoriaClinica, 
  HistoriaClinicaFilters, 
  CreateHistoriaClinicaDTO, 
  UpdateHistoriaClinicaDTO,
  PaginatedResponse 
} from '../types';

const BASE_PATH = '/historias_clinicas';

export const historiasClinicasApi = {
  /**
   * Obtiene historias clínicas de un paciente con paginación
   */
  getAll: async (filters: HistoriaClinicaFilters): Promise<PaginatedResponse<HistoriaClinica>> => {
    const params = new URLSearchParams();
    
    // id_paciente es requerido
    params.append('id_paciente', filters.id_paciente.toString());
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.per_page) params.append('per_page', filters.per_page.toString());

    const response = await apiClient.get(`${BASE_PATH}?${params.toString()}`);
    return response.data;
  },

  /**
   * Obtiene una historia clínica específica por ID
   */
  getById: async (id: number, id_paciente: number): Promise<HistoriaClinica> => {
    const response = await apiClient.get(`${BASE_PATH}/${id}?id_paciente=${id_paciente}`);
    return response.data;
  },

  /**
   * Crea una nueva historia clínica
   */
  create: async (data: CreateHistoriaClinicaDTO): Promise<{ id: number }> => {
    const response = await apiClient.post(BASE_PATH, data);
    return response.data;
  },

  /**
   * Actualiza una historia clínica existente
   */
  update: async (id: number, data: UpdateHistoriaClinicaDTO): Promise<{ updated: number }> => {
    const response = await apiClient.put(`${BASE_PATH}/${id}`, data);
    return response.data;
  },

  /**
   * Elimina una historia clínica
   */
  delete: async (id: number): Promise<{ deleted: number }> => {
    const response = await apiClient.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
