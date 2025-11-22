import { useQuery, UseQueryResult, useQueryClient } from '@tanstack/react-query';
import { medicosApi } from '@/api/endpoints/medicos';
import { Medico, MedicoFilters, PaginatedResponse, Horario } from '@/api/types';

// Query key factory
export const medicoKeys = {
  all: ['medicos'] as const,
  lists: () => [...medicoKeys.all, 'list'] as const,
  list: (filters?: MedicoFilters) => [...medicoKeys.lists(), filters] as const,
  details: () => [...medicoKeys.all, 'detail'] as const,
  detail: (id: number) => [...medicoKeys.details(), id] as const,
  horarios: (id: number) => [...medicoKeys.detail(id), 'horarios'] as const,
};

/**
 * Hook para obtener lista paginada de médicos con filtros
 */
export const useMedicos = (
  filters?: MedicoFilters
): UseQueryResult<PaginatedResponse<Medico>, Error> => {
  return useQuery({
    queryKey: medicoKeys.list(filters),
    queryFn: () => medicosApi.getAll(filters),
    staleTime: 30 * 1000, // 30 segundos
    gcTime: 5 * 60 * 1000, // 5 minutos
    placeholderData: (previousData) => previousData,
    retry: 2,
  });
};

/**
 * Hook para obtener un médico específico por ID
 */
export const useMedico = (id: number): UseQueryResult<Medico, Error> => {
  return useQuery({
    queryKey: medicoKeys.detail(id),
    queryFn: () => medicosApi.getById(id),
    enabled: !!id && id > 0,
    staleTime: 60 * 1000, // 1 minuto
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

/**
 * Hook para prefetch de médico (usar en hover)
 */
export const usePrefetchMedico = () => {
  const queryClient = useQueryClient();

  return (id: number) => {
    queryClient.prefetchQuery({
      queryKey: medicoKeys.detail(id),
      queryFn: () => medicosApi.getById(id),
      staleTime: 60 * 1000,
    });
  };
};

/**
 * Hook para obtener horarios de un médico específico
 */
export const useMedicoHorarios = (id: number): UseQueryResult<Horario[], Error> => {
  return useQuery({
    queryKey: medicoKeys.horarios(id),
    queryFn: () => medicosApi.getHorarios(id),
    enabled: !!id && id > 0,
    staleTime: 60 * 1000, // 1 minuto
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};
