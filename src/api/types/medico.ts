import { Localidad, TipoDocumento } from './geografia';

export interface Especialidad {
  id_especialidad: number;
  nombre: string;
}

export interface Medico {
  id_medico: number;
  nombre: string;
  apellido: string;
  matricula: string;
  telefono: string | null;
  email: string | null;
  id_localidad: number;
  img_url: string | null;
  biografia: string | null;
  nro_documento: string | null;
  id_tipo_documento: number;
  
  // Campos de JOIN (devueltos como strings planos por el backend)
  localidad?: string;  // nombre de localidad
  provincia?: string;  // nombre de provincia
  especialidades?: string;  // especialidades concatenadas con comas
}

export interface CreateMedicoDTO {
  nombre: string;
  apellido: string;
  id_tipo_documento: number;
  nro_documento: string;
  matricula: string;
  telefono?: string;
  email?: string;
  id_localidad: number;
  img_url?: string;
  biografia?: string;
  especialidades?: number[]; // Array de id_especialidad
  horarios?: Array<{
    dia_semana: string;
    hora_desde: string;
    hora_hasta: string;
  }>;
}

export interface UpdateMedicoDTO extends Partial<CreateMedicoDTO> {
  horarios?: Array<{
    id_horario?: number;
    dia_semana: string;
    hora_desde: string;
    hora_hasta: string;
  }>;
}

export interface MedicoFilters {
  page?: number;
  per_page?: number;
  nombre?: string;
  apellido?: string;
  matricula?: string;
  id_especialidad?: number;
}
