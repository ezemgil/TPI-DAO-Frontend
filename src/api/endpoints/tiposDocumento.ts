import apiClient from '../client';
import { TipoDocumento } from '../types/tipoDocumento';

export const tiposDocumentoApi = {
  // GET /api/v1/tipos_documento/
  getAll: async (): Promise<TipoDocumento[]> => {
    const response = await apiClient.get<TipoDocumento[]>('/tipos_documento/');
    return response.data;
  },
};
