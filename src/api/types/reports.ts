export interface AsistenciaStats {
  [estado: string]: number;
  total: number;
  chart_png?: string;
}

export interface TurnoPorMedicoRaw {
  id_medico: number;
  medico: string;
  fecha: string;
  turnos_count: number;
}

export interface TurnoPorEspecialidadRaw {
  id_especialidad: number;
  especialidad: string;
  turnos_count: number;
}

export interface PacienteAtendidoRaw {
  id_paciente: number;
  paciente: string;
  nro_documento: string;
}

export interface ReportFilters {
  fecha_desde: string;
  fecha_hasta: string;
  id_medico?: number;
  format?: 'json' | 'csv' | 'pdf';
  chart?: boolean;
}
