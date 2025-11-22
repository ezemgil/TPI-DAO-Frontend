import apiClient from '../client';
import { 
  AsistenciaStats, 
  TurnoPorMedicoRaw, 
  PacienteAtendidoRaw, 
  TurnoPorEspecialidadRaw,
  ReportFilters 
} from '../types/reports';

export const reportsApi = {
  // GET /api/v1/reports/asistencia_stats
  getAsistenciaStats: async (filters: ReportFilters): Promise<AsistenciaStats> => {
    const response = await apiClient.get<AsistenciaStats>('/reports/asistencia_stats', {
      params: {
        fecha_desde: filters.fecha_desde,
        fecha_hasta: filters.fecha_hasta,
        chart: filters.chart || false,
        format: filters.format || 'json',
      },
    });
    return response.data;
  },

  // GET /api/v1/reports/turnos_por_medico
  getTurnosPorMedico: async (filters: ReportFilters): Promise<TurnoPorMedicoRaw[]> => {
    const response = await apiClient.get<TurnoPorMedicoRaw[]>('/reports/turnos_por_medico', {
      params: {
        fecha_desde: filters.fecha_desde,
        fecha_hasta: filters.fecha_hasta,
        id_medico: filters.id_medico,
        format: filters.format || 'json',
      },
    });
    return response.data;
  },

  // GET /api/v1/reports/pacientes_atendidos
  getPacientesAtendidos: async (filters: ReportFilters): Promise<PacienteAtendidoRaw[]> => {
    const response = await apiClient.get<PacienteAtendidoRaw[]>('/reports/pacientes_atendidos', {
      params: {
        fecha_desde: filters.fecha_desde,
        fecha_hasta: filters.fecha_hasta,
        format: filters.format || 'json',
      },
    });
    return response.data;
  },

  // GET /api/v1/reports/turnos_por_especialidad
  getTurnosPorEspecialidad: async (filters: ReportFilters): Promise<TurnoPorEspecialidadRaw[]> => {
    const response = await apiClient.get<TurnoPorEspecialidadRaw[]>('/reports/turnos_por_especialidad', {
      params: {
        fecha_desde: filters.fecha_desde,
        fecha_hasta: filters.fecha_hasta,
        format: filters.format || 'json',
      },
    });
    return response.data;
  },

  // Descargar reporte en CSV
  downloadCSV: async (endpoint: string, filters: ReportFilters): Promise<Blob> => {
    const response = await apiClient.get(`/reports/${endpoint}`, {
      params: {
        ...filters,
        format: 'csv',
      },
      responseType: 'blob',
    });
    return response.data;
  },

  // Descargar reporte en PDF
  downloadPDF: async (endpoint: string, filters: ReportFilters): Promise<Blob> => {
    const response = await apiClient.get(`/reports/${endpoint}`, {
      params: {
        ...filters,
        format: 'pdf',
      },
      responseType: 'blob',
    });
    return response.data;
  },
};
