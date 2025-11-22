import { useQuery } from '@tanstack/react-query';
import { tiposDocumentoApi } from '@/api/endpoints';
import { TipoDocumento } from '@/api/types';

export function useTiposDocumento() {
  return useQuery<TipoDocumento[], Error>({
    queryKey: ['tipos-documento'],
    queryFn: tiposDocumentoApi.getAll,
    staleTime: 1000 * 60 * 60, // 1 hora - los tipos de documento casi nunca cambian
  });
}
