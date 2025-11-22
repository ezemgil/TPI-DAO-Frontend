import { Paciente } from './paciente';
import { Medico } from './medico';
import { Especialidad } from './medico';

export interface EstadoTurno {
  id_estado_turno: number;
  nombre: EstadoTurnoNombre;
}

export type EstadoTurnoNombre = 
  | 'Pendiente' 
  | 'Confirmado' 
  | 'Cancelado' 
  | 'Ausente'
  | 'Reprogramado'
  | 'Atendido';export interface Turno {
  id_turno: number;
  id_paciente: number;
  id_medico: number;
  id_especialidad: number;
  id_estado_turno: number;
  fecha: string; // ISO date YYYY-MM-DD
  hora: string; // HH:MM or HH:MM:SS
  observaciones?: string;
  reminder_sent?: number;
  reminder_sent_at?: string;
  
  // Campos de JOIN (cuando se incluyen en la respuesta)
  paciente?: Paciente;
  medico?: Medico;
  especialidad?: Especialidad;
  estado?: EstadoTurno;
}

export interface CreateTurnoDTO {
  id_paciente: number;
  id_medico: number;
  id_especialidad: number;
  fecha: string;
  hora: string;
  observaciones?: string;
}

export interface UpdateTurnoDTO extends Partial<CreateTurnoDTO> {
  id_estado_turno?: number;
}

export interface ReprogramarTurnoDTO {
  nueva_fecha: string;
  nueva_hora: string;
}

export interface TurnoFilters {
  page?: number;
  per_page?: number;
  id_paciente?: number;
  id_medico?: number;
  id_estado_turno?: number;
  fecha?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}

// Transiciones permitidas según el State Pattern del backend
export const TRANSICIONES_PERMITIDAS: Record<EstadoTurnoNombre, EstadoTurnoNombre[]> = {
  'Pendiente': ['Confirmado', 'Cancelado', 'Reprogramado'],
  'Confirmado': ['Atendido', 'Ausente', 'Cancelado'],
  'Atendido': [],
  'Cancelado': [],
  'Ausente': [],
  'Reprogramado': ['Pendiente'],
};

// Helper para verificar si una transición es válida
export const puedeTransicionar = (estadoActual: EstadoTurnoNombre, estadoNuevo: EstadoTurnoNombre): boolean => {
  return TRANSICIONES_PERMITIDAS[estadoActual]?.includes(estadoNuevo) || false;
};

// Colores para badges de estados
export const getEstadoColor = (estado: EstadoTurnoNombre): string => {
  const colors: Record<EstadoTurnoNombre, string> = {
    'Pendiente': 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    'Confirmado': 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300',
    'Cancelado': 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    'Ausente': 'bg-gray-100 text-gray-700 dark:bg-gray-950 dark:text-gray-300',
    'Reprogramado': 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    'Atendido': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  };
  return colors[estado] || 'bg-gray-100 text-gray-700 dark:bg-gray-950 dark:text-gray-300';
};
