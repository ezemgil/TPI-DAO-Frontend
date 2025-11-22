import apiClient from '../client';
import { EstadoTurno, PaginatedResponse } from '../types';

export const estadosTurnoApi = {
  // GET /api/v1/estados-turno/
  getAll: async (): Promise<EstadoTurno[]> => {
    const response = await apiClient.get<EstadoTurno[]>('/estados-turno/');
    return response.data;
  },

  // GET /api/v1/estados-turno/{id}
  getById: async (id: number): Promise<EstadoTurno> => {
    const response = await apiClient.get<EstadoTurno>(`/estados-turno/${id}`);
    return response.data;
  },

  // GET /api/v1/estados-turno/nombre/{nombre}
  getByName: async (nombre: string): Promise<EstadoTurno> => {
    const response = await apiClient.get<EstadoTurno>(`/estados-turno/nombre/${nombre}`);
    return response.data;
  },
};
