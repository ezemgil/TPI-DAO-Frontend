import { useMutation, useQueryClient } from '@tanstack/react-query';
import { medicosApi } from '@/api/endpoints/medicos';
import { medicoKeys } from '@/hooks/queries/useMedicos';

/**
 * Hook para subir la foto de un médico
 */
export const useUploadMedicoFoto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => 
      medicosApi.uploadFoto(id, file),
    onSuccess: (_, variables) => {
      // Invalidar la query del médico específico para que se recargue con la nueva foto
      queryClient.invalidateQueries({ queryKey: medicoKeys.detail(variables.id) });
      // También invalidar la lista de médicos
      queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
};

/**
 * Hook para eliminar la foto de un médico
 */
export const useDeleteMedicoFoto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => medicosApi.deleteFoto(id),
    onSuccess: (_, id) => {
      // Invalidar la query del médico específico
      queryClient.invalidateQueries({ queryKey: medicoKeys.detail(id) });
      // También invalidar la lista de médicos
      queryClient.invalidateQueries({ queryKey: medicoKeys.lists() });
    },
  });
};
