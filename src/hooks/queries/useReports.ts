import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/api/endpoints/reports';
import { AsistenciaStats, TurnoPorMedicoRaw, PacienteAtendidoRaw, TurnoPorEspecialidadRaw, ReportFilters } from '@/api/types';

export function useAsistenciaStats(filters: ReportFilters) {
  return useQuery<AsistenciaStats, Error>({
    queryKey: ['reports', 'asistencia-stats', filters],
    queryFn: () => reportsApi.getAsistenciaStats(filters),
    enabled: !!filters.fecha_desde && !!filters.fecha_hasta,
  });
}

export function useTurnosPorMedico(filters: ReportFilters) {
  return useQuery<TurnoPorMedicoRaw[], Error>({
    queryKey: ['reports', 'turnos-por-medico', filters],
    queryFn: () => reportsApi.getTurnosPorMedico(filters),
    enabled: !!filters.fecha_desde && !!filters.fecha_hasta,
  });
}

export function usePacientesAtendidos(filters: ReportFilters) {
  return useQuery<PacienteAtendidoRaw[], Error>({
    queryKey: ['reports', 'pacientes-atendidos', filters],
    queryFn: () => reportsApi.getPacientesAtendidos(filters),
    enabled: !!filters.fecha_desde && !!filters.fecha_hasta,
  });
}

export function useTurnosPorEspecialidad(filters: ReportFilters) {
  return useQuery<TurnoPorEspecialidadRaw[], Error>({
    queryKey: ['reports', 'turnos-por-especialidad', filters],
    queryFn: () => reportsApi.getTurnosPorEspecialidad(filters),
    enabled: !!filters.fecha_desde && !!filters.fecha_hasta,
  });
}
