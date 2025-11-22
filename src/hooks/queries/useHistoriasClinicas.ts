import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { historiasClinicasApi } from '@/api/endpoints/historiaClinica';
import { HistoriaClinica, HistoriaClinicaFilters, PaginatedResponse } from '@/api/types';

// Query key factory
export const historiaClinicaKeys = {
  all: ['historias_clinicas'] as const,
  lists: () => [...historiaClinicaKeys.all, 'list'] as const,
  list: (filters: HistoriaClinicaFilters) => [...historiaClinicaKeys.lists(), filters] as const,
  details: () => [...historiaClinicaKeys.all, 'detail'] as const,
  detail: (id: number, id_paciente: number) => [...historiaClinicaKeys.details(), id, id_paciente] as const,
};

/**
 * Hook para obtener historias clínicas de un paciente
 */
export const useHistoriasClinicas = (
  filters: HistoriaClinicaFilters
): UseQueryResult<PaginatedResponse<HistoriaClinica>, Error> => {
  return useQuery({
    queryKey: historiaClinicaKeys.list(filters),
    queryFn: () => historiasClinicasApi.getAll(filters),
    enabled: !!filters.id_paciente && filters.id_paciente > 0,
    staleTime: 30 * 1000, // 30 segundos
    gcTime: 5 * 60 * 1000, // 5 minutos
    retry: 2,
  });
};

/**
 * Hook para obtener una historia clínica específica
 */
export const useHistoriaClinica = (
  id: number, 
  id_paciente: number
): UseQueryResult<HistoriaClinica, Error> => {
  return useQuery({
    queryKey: historiaClinicaKeys.detail(id, id_paciente),
    queryFn: () => historiasClinicasApi.getById(id, id_paciente),
    enabled: !!id && id > 0 && !!id_paciente && id_paciente > 0,
    staleTime: 60 * 1000, // 1 minuto
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};
