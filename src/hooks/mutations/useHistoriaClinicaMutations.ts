import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { historiasClinicasApi } from '../../api/endpoints/historiaClinica';
import {
  CreateHistoriaClinicaDTO,
  UpdateHistoriaClinicaDTO,
  MutationResponse
} from '../../api/types';
import { historiaClinicaKeys } from '../queries/useHistoriasClinicas';

export const useCreateHistoriaClinica = (): UseMutationResult<
  { id: number },
  Error,
  CreateHistoriaClinicaDTO
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: historiasClinicasApi.create,
    onSuccess: (_, variables) => {
      // Invalidate all clinic history queries for this patient
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.list({ id_paciente: variables.id_paciente })
      });
    },
  });
};

export const useUpdateHistoriaClinica = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; data: UpdateHistoriaClinicaDTO; id_paciente: number }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => historiasClinicasApi.update(id, data),
    onSuccess: (_, variables) => {
      // Invalidate clinic history queries for this patient
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.list({ id_paciente: variables.id_paciente })
      });
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.detail(variables.id, variables.id_paciente)
      });
    },
  });
};

export const useDeleteHistoriaClinica = (): UseMutationResult<
  MutationResponse,
  Error,
  { id: number; id_paciente: number }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }) => historiasClinicasApi.delete(id),
    onSuccess: (_, variables) => {
      // Invalidate clinic history queries for this patient
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.list({ id_paciente: variables.id_paciente })
      });
      queryClient.removeQueries({
        queryKey: historiaClinicaKeys.detail(variables.id, variables.id_paciente)
      });
    },
  });
};