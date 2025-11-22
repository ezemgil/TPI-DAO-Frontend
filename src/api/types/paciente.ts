import { Localidad, TipoDocumento } from './geografia';

export interface Paciente {
  id_paciente: number;
  id_tipo_documento: number;
  nro_documento: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
  email: string | null;
  calle: string | null;
  nro_calle: string | null;
  id_localidad: number;
  fecha_nacimiento: string | null; // ISO date YYYY-MM-DD
  
  // Campos de JOIN (devueltos como strings planos por el backend)
  localidad?: string;  // nombre de localidad
  provincia?: string;  // nombre de provincia
  tipo_documento?: string;  // nombre de tipo de documento
}

export interface CreatePacienteDTO {
  id_tipo_documento: number;
  nro_documento: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  email?: string;
  calle?: string;
  nro_calle?: string;
  id_localidad: number;
  fecha_nacimiento?: string;
}

export interface UpdatePacienteDTO extends Partial<CreatePacienteDTO> {}

export interface PacienteFilters {
  page?: number;
  per_page?: number;
  nombre?: string;
  apellido?: string;
  nro_documento?: string;
  id_tipo_documento?: number;
  id_localidad?: number;
}
