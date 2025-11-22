import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { toast } from 'sonner';
import { medicosApi } from '@/api/endpoints/medicos';
import { CreateMedicoDTO, UpdateMedicoDTO, MutationResponse } from '@/api/types';
import { medicoKeys } from '../queries/useMedicos';
import { getErrorMessage } from '@/api/client';

/**
 * Hook para crear un nuevo médico
 */
export const useCreateMedico = (): UseMutationResult<number, Error, CreateMedicoDTO> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMedicoDTO) => medicosApi.create(data),
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
      toast.success(`Médico creado exitosamente (ID: ${id})`);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al crear médico: ${message}`);
    },
  });
};

/**
 * Hook para actualizar un médico existente
 */
export const useUpdateMedico = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; data: UpdateMedicoDTO }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => medicosApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: medicoKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
      toast.success('Médico actualizado exitosamente');
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al actualizar médico: ${message}`);
    },
  });
};

/**
 * Hook para eliminar un médico
 */
export const useDeleteMedico = (): UseMutationResult<MutationResponse, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => medicosApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: medicoKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
      toast.success('Médico eliminado exitosamente');
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al eliminar médico: ${message}`);
    },
  });
};
