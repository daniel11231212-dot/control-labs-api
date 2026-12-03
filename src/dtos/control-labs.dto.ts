import { Rol, EstadoCuenta, EstadoAmbiente, EstadoEquipo, EstadoNovedad, Prioridad } from '../models/types';

export interface CrearUsuarioDTO { nombre: string; email: string; password: string; rol: Rol }
export interface ActualizarUsuarioDTO { rol?: Rol; estado?: EstadoCuenta; password?: string }
export interface CrearAmbienteDTO { nombre: string; ubicacion: string; capacidad: number }
export interface ActualizarAmbienteDTO { nombre?: string; ubicacion?: string; capacidad?: number; estado?: EstadoAmbiente }
export interface CrearEquipoDTO { nombre: string; serial: string; ambienteId: string }
export interface ActualizarEquipoDTO { nombre?: string; serial?: string; ambienteId?: string; estado?: EstadoEquipo }
export interface CrearNovedadDTO { descripcion: string; prioridad?: Prioridad; equipoId?: string; ambienteId?: string; reportadoPor?: string }
export interface ActualizarNovedadDTO { estado: EstadoNovedad }
