import apiClient from '../client';
import { 
  Turno, 
  CreateTurnoDTO, 
  UpdateTurnoDTO,
  ReprogramarTurnoDTO,
  TurnoFilters,
  PaginatedResponse,
  CreateResponse,
  MutationResponse
} from '../types';

export const turnosApi = {
  // GET /api/v1/turnos/
  getAll: async (filters?: TurnoFilters): Promise<PaginatedResponse<Turno>> => {
    const response = await apiClient.get<PaginatedResponse<Turno>>('/turnos/', {
      params: {
        page: filters?.page || 1,
        per_page: filters?.per_page || 10,
        ...filters,
      },
    });
    return response.data;
  },

  // GET /api/v1/turnos/{id}
  getById: async (id: number): Promise<Turno> => {
    const response = await apiClient.get<Turno>(`/turnos/${id}`);
    return response.data;
  },

  // POST /api/v1/turnos/
  create: async (data: CreateTurnoDTO): Promise<number> => {
    const response = await apiClient.post<CreateResponse>('/turnos/', data);
    return response.data.id;
  },

  // PUT /api/v1/turnos/{id}
  update: async (id: number, data: UpdateTurnoDTO): Promise<MutationResponse> => {
    const response = await apiClient.put<MutationResponse>(`/turnos/${id}`, data);
    return response.data;
  },

  // DELETE /api/v1/turnos/{id}
  delete: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.delete<MutationResponse>(`/turnos/${id}`);
    return response.data;
  },

  // Métodos de transición de estado (usando el servicio del backend)
  // Estos endpoints asumen que el backend tiene métodos específicos para cambios de estado
  
  // Cambiar estado genérico
  cambiarEstado: async (id: number, id_estado_turno: number): Promise<MutationResponse> => {
    const response = await apiClient.put<MutationResponse>(`/turnos/${id}`, {
      id_estado_turno
    });
    return response.data;
  },

  // Confirmar turno (Pendiente -> Confirmado)
  confirmar: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.post<MutationResponse>(`/turnos/${id}/confirm`);
    return response.data;
  },

  // Cancelar turno
  cancelar: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.post<MutationResponse>(`/turnos/${id}/cancel`);
    return response.data;
  },

  // Marcar como atendido
  atender: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.post<MutationResponse>(`/turnos/${id}/atender`);
    return response.data;
  },

  // Marcar como completado
  completar: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.put<MutationResponse>(`/turnos/${id}`, {
      id_estado_turno: 6 // ID del estado Completado (same as Atendido for now)
    });
    return response.data;
  },

  // Reprogramar turno
  reprogramar: async (id: number, data: ReprogramarTurnoDTO): Promise<MutationResponse> => {
    const response = await apiClient.post<MutationResponse>(`/turnos/${id}/reprogram`, {
      fecha: data.nueva_fecha,
      hora: data.nueva_hora
    });
    return response.data;
  },

  // Marcar como reprogramado (sin crear nuevo turno)
  markReprogramado: async (id: number): Promise<MutationResponse> => {
    const response = await apiClient.post<MutationResponse>(`/turnos/${id}/mark-reprogramado`);
    return response.data;
  },
};
