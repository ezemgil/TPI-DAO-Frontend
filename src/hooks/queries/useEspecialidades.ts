import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { especialidadesApi } from '@/api/endpoints/especialidades';
import { Especialidad, PaginatedResponse } from '@/api/types';

// Query key factory
export const especialidadKeys = {
  all: ['especialidades'] as const,
  lists: () => [...especialidadKeys.all, 'list'] as const,
  list: (page?: number, per_page?: number) => [...especialidadKeys.lists(), { page, per_page }] as const,
  details: () => [...especialidadKeys.all, 'detail'] as const,
  detail: (id: number) => [...especialidadKeys.details(), id] as const,
};

/**
 * Hook para obtener todas las especialidades
 * Por defecto carga todas (per_page=100) ya que suelen ser pocas
 */
export const useEspecialidades = (): UseQueryResult<PaginatedResponse<Especialidad>, Error> => {
  return useQuery({
    queryKey: especialidadKeys.list(1, 100),
    queryFn: () => especialidadesApi.getAll(1, 100),
    staleTime: Infinity, // Las especialidades raramente cambian
    gcTime: 60 * 60 * 1000, // 1 hora
    retry: 2,
  });
};

/**
 * Hook para obtener una especialidad específica por ID
 */
export const useEspecialidad = (id: number): UseQueryResult<Especialidad, Error> => {
  return useQuery({
    queryKey: especialidadKeys.detail(id),
    queryFn: () => especialidadesApi.getById(id),
    enabled: !!id && id > 0,
    staleTime: Infinity,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};
