import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { provinciasApi } from '@/api/endpoints/geografia';
import { Provincia } from '@/api/types';

// Query key factory
export const provinciaKeys = {
  all: ['provincias'] as const,
  detail: (id: number) => ['provincias', id] as const,
};

/**
 * Hook para obtener todas las provincias
 * Las provincias se cachean indefinidamente ya que no cambian frecuentemente
 */
export const useProvincias = (): UseQueryResult<Provincia[], Error> => {
  return useQuery({
    queryKey: provinciaKeys.all,
    queryFn: () => provinciasApi.getAll(),
    staleTime: Infinity, // Las provincias no cambian, cache permanente
    cacheTime: Infinity,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

/**
 * Hook para obtener una provincia específica por ID
 */
export const useProvincia = (id: number): UseQueryResult<Provincia, Error> => {
  return useQuery({
    queryKey: provinciaKeys.detail(id),
    queryFn: () => provinciasApi.getById(id),
    enabled: !!id && id > 0,
    staleTime: Infinity,
    cacheTime: Infinity,
  });
};
