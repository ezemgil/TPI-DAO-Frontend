import apiClient from '../client';
import { Provincia, Localidad, LocalidadFilters, PaginatedResponse } from '../types';

// Endpoints de Provincias
export const provinciasApi = {
  // GET /api/v1/provincias/
  getAll: async (): Promise<Provincia[]> => {
    const response = await apiClient.get<PaginatedResponse<Provincia>>('/provincias/', {
      params: { per_page: 100 }, // Obtener todas las provincias
    });
    return response.data.items || response.data as unknown as Provincia[];
  },

  // GET /api/v1/provincias/{id}
  getById: async (id: number): Promise<Provincia> => {
    const response = await apiClient.get<Provincia>(`/provincias/${id}`);
    return response.data;
  },
};

// Endpoints de Localidades
export const localidadesApi = {
  // GET /api/v1/localidades/
  getAll: async (filters?: LocalidadFilters): Promise<Localidad[]> => {
    const response = await apiClient.get<PaginatedResponse<Localidad>>('/localidades/', {
      params: {
        per_page: 1000, // Obtener muchas localidades
        ...filters,
      },
    });
    return response.data.items || response.data as unknown as Localidad[];
  },

  // GET /api/v1/localidades/ filtradas por provincia
  getByProvincia: async (idProvincia: number): Promise<Localidad[]> => {
    return localidadesApi.getAll({ id_provincia: idProvincia });
  },

  // GET /api/v1/localidades/{id}
  getById: async (id: number): Promise<Localidad> => {
    const response = await apiClient.get<Localidad>(`/localidades/${id}`);
    return response.data;
  },
};
