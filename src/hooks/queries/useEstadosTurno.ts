import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { estadosTurnoApi } from '../../api/endpoints';
import { EstadoTurno } from '../../api/types';

export const estadosTurnoKeys = {
  all: ['estados-turno'] as const,
  lists: () => [...estadosTurnoKeys.all, 'list'] as const,
  list: () => [...estadosTurnoKeys.lists()] as const,
  details: () => [...estadosTurnoKeys.all, 'detail'] as const,
  detail: (id: number) => [...estadosTurnoKeys.details(), id] as const,
  byName: (nombre: string) => [...estadosTurnoKeys.all, 'name', nombre] as const,
};

export const useEstadosTurno = (): UseQueryResult<EstadoTurno[], Error> => {
  return useQuery({
    queryKey: estadosTurnoKeys.list(),
    queryFn: estadosTurnoApi.getAll,
    staleTime: 1000 * 60 * 60, // 1 hora (los estados cambian raramente)
  });
};

export const useEstadoTurno = (id: number): UseQueryResult<EstadoTurno, Error> => {
  return useQuery({
    queryKey: estadosTurnoKeys.detail(id),
    queryFn: () => estadosTurnoApi.getById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 60, // 1 hora
  });
};

export const useEstadoTurnoByName = (nombre: string): UseQueryResult<EstadoTurno, Error> => {
  return useQuery({
    queryKey: estadosTurnoKeys.byName(nombre),
    queryFn: () => estadosTurnoApi.getByName(nombre),
    enabled: !!nombre,
    staleTime: 1000 * 60 * 60, // 1 hora
  });
};
