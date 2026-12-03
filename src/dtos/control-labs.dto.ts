
export interface CrearUsuarioDTO {
  nombre: string;
  email: string;
  rol: 'ADMIN' | 'GUARDA' | 'INSTRUCTOR';
}

export interface ActualizarUsuarioDTO {
  rol?: 'ADMIN' | 'GUARDA' | 'INSTRUCTOR';
  activo?: boolean;
}

export interface CrearAmbienteDTO {
  nombre: string;
  bloque: string;
  capacidad_pcs: number;
}

export interface ActualizarAmbienteDTO {
  nombre?: string;
  bloque?: string;
  capacidad_pcs?: number;
  estado?: 'OPERATIVO' | 'MANTENIMIENTO' | 'FUERA_DE_SERVICIO';
}

export interface CrearEquipoDTO {
  placa_sena: string;
  codigo_activo: string;
  tipo: 'COMPUTADOR' | 'MOUSE' | 'TECLADO' | 'CARGADOR' | 'TELEVISOR' | 'CONTROL_TV';
  room_id: string;
}

export interface ActualizarEquipoDTO {
  placa_sena?: string;
  codigo_activo?: string;
  tipo?: 'COMPUTADOR' | 'MOUSE' | 'TECLADO' | 'CARGADOR' | 'TELEVISOR' | 'CONTROL_TV';
  room_id?: string;
  estado?: 'OPERATIVO' | 'MANTENIMIENTO' | 'FUERA_DE_SERVICIO';
}

export interface CrearNovedadDTO {
  descripcion: string;
  prioridad?: 'BAJA' | 'MEDIA' | 'ALTA';
  equipment_id: string;
  reported_by: string;
}

export interface ActualizarNovedadDTO {
  estado: 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTA';
}
