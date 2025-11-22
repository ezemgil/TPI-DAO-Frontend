import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { turnosApi } from '../../api/endpoints';
import { Turno, TurnoFilters, PaginatedResponse } from '../../api/types';

export const turnosKeys = {
  all: ['turnos'] as const,
  lists: () => [...turnosKeys.all, 'list'] as const,
  list: (filters?: TurnoFilters) => [...turnosKeys.lists(), filters] as const,
  details: () => [...turnosKeys.all, 'detail'] as const,
  detail: (id: number) => [...turnosKeys.details(), id] as const,
};

export const useTurnos = (
  filters?: TurnoFilters
): UseQueryResult<PaginatedResponse<Turno>, Error> => {
  return useQuery({
    queryKey: turnosKeys.list(filters),
    queryFn: () => turnosApi.getAll(filters),
    staleTime: 1000 * 60 * 2, // 2 minutos
  });
};

export const useTurno = (id: number): UseQueryResult<Turno, Error> => {
  return useQuery({
    queryKey: turnosKeys.detail(id),
    queryFn: () => turnosApi.getById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 2, // 2 minutos
  });
};
