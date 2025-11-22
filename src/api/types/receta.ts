export interface Receta {
  id_receta: number;
  id_paciente: number;
  id_medico: number;
  id_turno: number;
  detalle: string;
  turno_fecha?: string;
  turno_hora?: string;
  // Relaciones pobladas por el backend
  paciente?: {
    id_paciente: number;
    nombre: string;
    apellido: string;
    nro_documento: string;
    email?: string;
    tipo_documento?: string;
  };
  medico?: {
    id_medico: number;
    nombre: string;
    apellido: string;
    matricula: string;
    img_url?: string;
    especialidades?: string[];
  };
  turno?: {
    id_turno: number;
    fecha: string;
    hora: string;
    id_estado_turno: number;
    estado?: string;
  };
}

export interface CreateRecetaDTO {
  id_paciente: number;
  id_medico: number;
  id_turno: number;
  detalle: string;
}

export interface UpdateRecetaDTO {
  detalle?: string;
}

export interface RecetaFilters {
  id_paciente?: number;
  id_medico?: number;
  id_turno?: number;
  page?: number;
  per_page?: number;
}
