import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { toast } from 'sonner';
import { especialidadesApi, CreateEspecialidadDTO, UpdateEspecialidadDTO } from '@/api/endpoints/especialidades';
import { MutationResponse } from '@/api/types';
import { especialidadKeys } from '../queries/useEspecialidades';
import { getErrorMessage } from '@/api/client';

/**
 * Hook para crear una nueva especialidad
 */
export const useCreateEspecialidad = (): UseMutationResult<number, Error, CreateEspecialidadDTO> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEspecialidadDTO) => especialidadesApi.create(data),
    onSuccess: (id) => {
      // Invalidar todas las listas de especialidades para refrescar
      queryClient.invalidateQueries({ queryKey: especialidadKeys.lists() });
      toast.success(`Especialidad creada exitosamente (ID: ${id})`);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al crear especialidad: ${message}`);
    },
  });
};

/**
 * Hook para actualizar una especialidad existente
 */
export const useUpdateEspecialidad = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; data: UpdateEspecialidadDTO }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => especialidadesApi.update(id, data),
    onSuccess: (_, variables) => {
      // Invalidar el detalle de la especialidad y las listas
      queryClient.invalidateQueries({ queryKey: especialidadKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: especialidadKeys.lists() });
      toast.success('Especialidad actualizada exitosamente');
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al actualizar especialidad: ${message}`);
    },
  });
};

/**
 * Hook para eliminar una especialidad
 */
export const useDeleteEspecialidad = (): UseMutationResult<MutationResponse, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => especialidadesApi.delete(id),
    onSuccess: (_, id) => {
      // Remover del cache y refrescar listas
      queryClient.removeQueries({ queryKey: especialidadKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: especialidadKeys.lists() });
      toast.success('Especialidad eliminada exitosamente');
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al eliminar especialidad: ${message}`);
    },
  });
};