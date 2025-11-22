import { useQuery } from '@tanstack/react-query';
import { recetasApi } from '@/api/endpoints/recetas';
import { Receta, RecetaFilters } from '@/api/types/receta';

export function useRecetas(filters?: RecetaFilters) {
  return useQuery<Receta[], Error>({
    queryKey: ['recetas', filters],
    queryFn: () => recetasApi.getAll(filters),
  });
}

export function useReceta(id: number) {
  return useQuery<Receta, Error>({
    queryKey: ['recetas', id],
    queryFn: () => recetasApi.getById(id),
    enabled: !!id,
  });
}
