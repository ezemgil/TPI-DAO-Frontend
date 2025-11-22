import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { handleApiError } from '../../api/client';
import { turnosApi } from '../../api/endpoints';
import { 
  CreateTurnoDTO, 
  UpdateTurnoDTO, 
  ReprogramarTurnoDTO,
  MutationResponse 
} from '../../api/types';
import { turnosKeys } from '../queries/useTurnos';

export const useCreateTurno = (): UseMutationResult<
  number,
  Error,
  CreateTurnoDTO
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
    },
  });
};

export const useUpdateTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; data: UpdateTurnoDTO }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => turnosApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(variables.id) });
    },
  });
};

export const useDeleteTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  number
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.delete,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.removeQueries({ queryKey: turnosKeys.detail(id) });
    },
  });
};

// Mutations para transiciones de estado
export const useConfirmarTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  number
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.confirmar,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
    },
    onError: (error: unknown) => {
      handleApiError(error, 'No se pudo confirmar el turno');
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
    },
    onSettled: (_, __, id) => {
      if (typeof id === 'number') {
        queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
      }
    }
  });
};

export const useCancelarTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  number
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.cancelar,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
    },
    onError: (error: unknown) => {
      handleApiError(error, 'No se pudo cancelar el turno');
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
    },
    onSettled: (_, __, id) => {
      if (typeof id === 'number') {
        queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
      }
    }
  });
};

export const useAtenderTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  number
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.atender,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
    },
    onError: (error: unknown) => {
      handleApiError(error, 'No se pudo marcar el turno como atendido');
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
    },
    onSettled: (_, __, id) => {
      if (typeof id === 'number') {
        queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
      }
    }
  });
};

export const useCompletarTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  number
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.completar,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
    },
  });
};

export const useReprogramarTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; data: ReprogramarTurnoDTO }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => turnosApi.reprogramar(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(variables.id) });
    },
    onError: (error: unknown, variables) => {
      handleApiError(error, 'No se pudo reprogramar el turno');
      if (variables) {
        queryClient.invalidateQueries({ queryKey: turnosKeys.detail(variables.id) });
      }
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
    },
    onSettled: (_, __, variables) => {
      if (variables && typeof variables.id === 'number') {
        queryClient.invalidateQueries({ queryKey: turnosKeys.detail(variables.id) });
      }
    }
  });
};

export const useMarkReprogramadoTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  number
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: turnosApi.markReprogramado,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(id) });
    },
  });
};

export const useCambiarEstadoTurno = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; id_estado_turno: number }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, id_estado_turno }) => 
      turnosApi.cambiarEstado(id, id_estado_turno),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: turnosKeys.lists() });
      queryClient.invalidateQueries({ queryKey: turnosKeys.detail(variables.id) });
    },
  });
};
