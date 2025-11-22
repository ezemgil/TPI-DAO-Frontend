import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { toast } from 'sonner';
import { pacientesApi } from '@/api/endpoints/pacientes';
import { CreatePacienteDTO, UpdatePacienteDTO, MutationResponse } from '@/api/types';
import { pacienteKeys } from '../queries/usePacientes';
import { getErrorMessage } from '@/api/client';

/**
 * Hook para crear un nuevo paciente
 */
export const useCreatePaciente = (): UseMutationResult<number, Error, CreatePacienteDTO> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePacienteDTO) => pacientesApi.create(data),
    onSuccess: (id) => {
      // Invalidar todas las listas de pacientes para refrescar
      queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() });
      toast.success(`Paciente creado exitosamente (ID: ${id})`);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al crear paciente: ${message}`);
    },
  });
};

/**
 * Hook para actualizar un paciente existente
 */
export const useUpdatePaciente = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; data: UpdatePacienteDTO }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => pacientesApi.update(id, data),
    onSuccess: (_, variables) => {
      // Invalidar el detalle del paciente y las listas
      queryClient.invalidateQueries({ queryKey: pacienteKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() });
      toast.success('Paciente actualizado exitosamente');
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al actualizar paciente: ${message}`);
    },
  });
};

/**
 * Hook para eliminar un paciente
 */
export const useDeletePaciente = (): UseMutationResult<MutationResponse, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => pacientesApi.delete(id),
    onSuccess: (_, id) => {
      // Remover del cache y refrescar listas
      queryClient.removeQueries({ queryKey: pacienteKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: pacienteKeys.lists() });
      toast.success('Paciente eliminado exitosamente');
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(`Error al eliminar paciente: ${message}`);
    },
  });
};
