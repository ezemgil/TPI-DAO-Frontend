export interface HistoriaClinica {
  id_historia_clinica: number;
  id_paciente: number;
  fecha: string; // ISO date YYYY-MM-DD
  observaciones: string;
}

export interface HistoriaClinicaFilters {
  page?: number;
  per_page?: number;
  id_paciente: number; // Requerido por el backend
}

export interface CreateHistoriaClinicaDTO {
  id_paciente: number;
  fecha: string;
  observaciones: string;
}

export interface UpdateHistoriaClinicaDTO extends Partial<CreateHistoriaClinicaDTO> {}
