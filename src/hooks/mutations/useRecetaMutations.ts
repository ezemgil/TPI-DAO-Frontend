import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recetasApi } from '@/api/endpoints/recetas';
import { CreateRecetaDTO, UpdateRecetaDTO } from '@/api/types/receta';
import { useToast } from '@/hooks/use-toast';

export function useCreateReceta() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CreateRecetaDTO) => recetasApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recetas'] });
      toast({
        title: 'Receta creada',
        description: 'La receta se ha creado correctamente',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo crear la receta',
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateReceta() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateRecetaDTO }) =>
      recetasApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recetas'] });
      toast({
        title: 'Receta actualizada',
        description: 'La receta se ha actualizado correctamente',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo actualizar la receta',
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteReceta() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: number) => recetasApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recetas'] });
      toast({
        title: 'Receta eliminada',
        description: 'La receta se ha eliminado correctamente',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo eliminar la receta',
        variant: 'destructive',
      });
    },
  });
}
