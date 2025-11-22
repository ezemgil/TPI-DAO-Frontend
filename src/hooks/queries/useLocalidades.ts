import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { localidadesApi } from '@/api/endpoints/geografia';
import { Localidad } from '@/api/types';

// Query key factory
export const localidadKeys = {
  all: ['localidades'] as const,
  byProvincia: (idProvincia: number) => ['localidades', 'provincia', idProvincia] as const,
  detail: (id: number) => ['localidades', id] as const,
};

/**
 * Hook para obtener todas las localidades (opcional filtro por provincia)
 */
export const useLocalidades = (idProvincia?: number): UseQueryResult<Localidad[], Error> => {
  return useQuery({
    queryKey: idProvincia 
      ? localidadKeys.byProvincia(idProvincia)
      : localidadKeys.all,
    queryFn: () => idProvincia 
      ? localidadesApi.getByProvincia(idProvincia)
      : localidadesApi.getAll(),
    enabled: idProvincia === undefined || idProvincia > 0,
    staleTime: 5 * 60 * 1000, // 5 minutos
    cacheTime: 30 * 60 * 1000, // 30 minutos
    retry: 3,
  });
};

/**
 * Hook para obtener una localidad específica por ID
 */
export const useLocalidad = (id: number): UseQueryResult<Localidad, Error> => {
  return useQuery({
    queryKey: localidadKeys.detail(id),
    queryFn: () => localidadesApi.getById(id),
    enabled: !!id && id > 0,
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
  });
};
