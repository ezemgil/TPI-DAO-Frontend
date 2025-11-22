// Tipos comunes para respuestas paginadas
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages?: number;
}

// Tipo genérico para respuestas de creación
export interface CreateResponse {
  id: number;
}

// Tipo genérico para respuestas de actualización/eliminación
export interface MutationResponse {
  updated?: number;
  deleted?: number;
  success?: boolean;
  message?: string;
}

// Tipo para errores de la API
export interface ApiError {
  error: string;
  message?: string;
  details?: Record<string, unknown>;
}

// Filtros comunes
export interface BaseFilters {
  page?: number;
  per_page?: number;
}
