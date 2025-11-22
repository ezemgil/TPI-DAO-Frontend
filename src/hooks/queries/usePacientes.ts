import { useQuery, UseQueryResult, useQueryClient } from '@tanstack/react-query';
import { pacientesApi } from '@/api/endpoints/pacientes';
import { Paciente, PacienteFilters, PaginatedResponse } from '@/api/types';

// Query key factory
export const pacienteKeys = {
  all: ['pacientes'] as const,
  lists: () => [...pacienteKeys.all, 'list'] as const,
  list: (filters?: PacienteFilters) => [...pacienteKeys.lists(), filters] as const,
  details: () => [...pacienteKeys.all, 'detail'] as const,
  detail: (id: number) => [...pacienteKeys.details(), id] as const,
};

/**
 * Hook para obtener lista paginada de pacientes con filtros
 */
export const usePacientes = (
  filters?: PacienteFilters
): UseQueryResult<PaginatedResponse<Paciente>, Error> => {
  return useQuery({
    queryKey: pacienteKeys.list(filters),
    queryFn: () => pacientesApi.getAll(filters),
    staleTime: 0, // Permitir refetch inmediato después de mutaciones
    gcTime: 5 * 60 * 1000, // 5 minutos (antes cacheTime)
    placeholderData: (previousData) => previousData, // Mantener datos previos durante cambio de página
    retry: 2,
  });
};

/**
 * Hook para obtener un paciente específico por ID
 */
export const usePaciente = (id: number): UseQueryResult<Paciente, Error> => {
  return useQuery({
    queryKey: pacienteKeys.detail(id),
    queryFn: () => pacientesApi.getById(id),
    enabled: !!id && id > 0,
    staleTime: 60 * 1000, // 1 minuto
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

/**
 * Hook para prefetch de paciente (usar en hover)
 */
export const usePrefetchPaciente = () => {
  const queryClient = useQueryClient();

  return (id: number) => {
    queryClient.prefetchQuery({
      queryKey: pacienteKeys.detail(id),
      queryFn: () => pacientesApi.getById(id),
      staleTime: 60 * 1000,
    });
  };
};
