export interface Provincia {
  id_provincia: number;
  nombre: string;
}

export interface Localidad {
  id_localidad: number;
  nombre: string;
  id_provincia: number;
  provincia?: Provincia;
}

export interface TipoDocumento {
  id_tipo_documento: number;
  nombre: string;
}

export interface LocalidadFilters {
  id_provincia?: number;
  nombre?: string;
}
