import { ControlLabsRepository } from '../repositories/control-labs.repository';
import { Usuario, Ambiente, Equipo, Novedad, Rol, EstadoCuenta, EstadoAmbiente, EstadoEquipo, EstadoNovedad, Prioridad } from '../models/types';
import { CrearUsuarioDTO, ActualizarUsuarioDTO, CrearAmbienteDTO, ActualizarAmbienteDTO, CrearEquipoDTO, ActualizarEquipoDTO, CrearNovedadDTO, ActualizarNovedadDTO } from '../dtos/control-labs.dto';
import { DomainError } from '../errors/domain.error';
import { newId, hashPassword } from '../utils/helpers';

export class ControlLabsService {
  constructor(private readonly repository: ControlLabsRepository) {}

  private require<T>(item: T | undefined, message: string): T {
    if (!item) throw new DomainError('NOT_FOUND', message);
    return item;
  }

  public listUsers(): Omit<Usuario, 'passwordHash'>[] {
    return this.repository.usuarios.filter(u => !u.eliminado).map(({ passwordHash, ...u }) => u);
  }

  public createUser(input: CrearUsuarioDTO): Omit<Usuario, 'passwordHash'> {
    const { nombre, email, password, rol } = input ?? {} as CrearUsuarioDTO;
    if (!nombre || !email || !password || !['estudiante', 'docente', 'administrador'].includes(rol)) throw new DomainError('VALIDATION_ERROR', 'nombre, email, password y rol válido son obligatorios');
    if (this.repository.usuarios.some(u => u.email === email && !u.eliminado)) throw new DomainError('CONFLICT', 'El email ya está registrado');
    const user: Usuario = { id: newId(), nombre, email, passwordHash: hashPassword(password), rol, estado: 'activo', eliminado: false, creadoEn: new Date().toISOString() };
    this.repository.usuarios.push(user);
    const { passwordHash, ...publicUser } = user;
    return publicUser;
  }

  public getUser(id: string): Omit<Usuario, 'passwordHash'> {
    const user = this.require(this.repository.usuarios.find(u => u.id === id && !u.eliminado), 'Usuario no encontrado');
    const { passwordHash, ...publicUser } = user;
    return publicUser;
  }

  public updateUser(id: string, input: ActualizarUsuarioDTO): Omit<Usuario, 'passwordHash'> {
    const user = this.require(this.repository.usuarios.find(u => u.id === id && !u.eliminado), 'Usuario no encontrado');
    const changes = Object.fromEntries(Object.entries(input ?? {}).filter(([,v]) => v !== undefined));
    if (!Object.keys(changes).length) throw new DomainError('VALIDATION_ERROR', 'Envíe al menos uno de: rol, estado, password');
    if (input.rol && !['estudiante', 'docente', 'administrador'].includes(input.rol)) throw new DomainError('VALIDATION_ERROR', 'Rol inválido');
    if (input.estado && !['activo', 'inactivo', 'suspendido'].includes(input.estado)) throw new DomainError('VALIDATION_ERROR', 'Estado de cuenta inválido');
    if (input.rol) user.rol = input.rol;
    if (input.estado) user.estado = input.estado;
    if (input.password) user.passwordHash = hashPassword(input.password);
    const { passwordHash, ...publicUser } = user;
    return publicUser;
  }

  public deleteUser(id: string): void {
    const user = this.require(this.repository.usuarios.find(u => u.id === id && !u.eliminado), 'Usuario no encontrado');
    user.eliminado = true;
    user.estado = 'inactivo';
  }

  public listRooms(): Ambiente[] { return this.repository.ambientes; }

  public createRoom(input: CrearAmbienteDTO): Ambiente {
    const { nombre, ubicacion, capacidad } = input ?? {} as CrearAmbienteDTO;
    if (!nombre || !ubicacion || !Number.isInteger(capacidad) || capacidad <= 0) throw new DomainError('VALIDATION_ERROR', 'nombre, ubicacion y capacidad (entero > 0) son obligatorios');
    const room: Ambiente = { id: newId(), nombre, ubicacion, capacidad, estado: 'operativo' };
    this.repository.ambientes.push(room);
    return room;
  }

  public updateRoom(id: string, input: ActualizarAmbienteDTO): Ambiente {
    const room = this.require(this.repository.ambientes.find(x => x.id === id), 'Ambiente no encontrado');
    const changes = Object.fromEntries(Object.entries(input ?? {}).filter(([,v]) => v !== undefined));
    if (!Object.keys(changes).length) throw new DomainError('VALIDATION_ERROR', 'No hay campos para actualizar');
    if (input.capacidad !== undefined && (!Number.isInteger(input.capacidad) || input.capacidad <= 0)) throw new DomainError('VALIDATION_ERROR', 'capacidad debe ser un entero > 0');
    if (input.estado && !['operativo', 'mantenimiento', 'inactivo'].includes(input.estado)) throw new DomainError('VALIDATION_ERROR', 'Estado de ambiente inválido');
    Object.assign(room, input);
    return room;
  }

  public listEquipment(ambienteId?: string): Equipo[] {
    return this.repository.equipos.filter(e => !ambienteId || e.ambienteId === ambienteId);
  }

  public createEquipment(input: CrearEquipoDTO): Equipo {
    const { nombre, serial, ambienteId } = input ?? {} as CrearEquipoDTO;
    if (!nombre || !serial || !ambienteId) throw new DomainError('VALIDATION_ERROR', 'nombre, serial y ambienteId son obligatorios');
    if (!this.repository.ambientes.some(a => a.id === ambienteId)) throw new DomainError('NOT_FOUND', 'Ambiente no encontrado');
    if (this.repository.equipos.some(e => e.serial === serial)) throw new DomainError('CONFLICT', 'El serial ya está registrado');
    const equipment: Equipo = { id: newId(), nombre, serial, ambienteId, estado: 'operativo' };
    this.repository.equipos.push(equipment);
    return equipment;
  }

  public updateEquipment(id: string, input: ActualizarEquipoDTO): Equipo {
    const equipment = this.require(this.repository.equipos.find(e => e.id === id), 'Equipo no encontrado');
    const changes = Object.fromEntries(Object.entries(input ?? {}).filter(([,v]) => v !== undefined));
    if (!Object.keys(changes).length) throw new DomainError('VALIDATION_ERROR', 'No hay campos para actualizar');
    if (input.estado && !['operativo', 'mantenimiento', 'dañado', 'baja'].includes(input.estado)) throw new DomainError('VALIDATION_ERROR', 'Estado de equipo inválido');
    if (input.ambienteId && !this.repository.ambientes.some(a => a.id === input.ambienteId)) throw new DomainError('NOT_FOUND', 'Ambiente no encontrado');
    Object.assign(equipment, input);
    return equipment;
  }

  public listIncidents(): Novedad[] { return this.repository.novedades; }

  public createIncident(input: CrearNovedadDTO): Novedad {
    const { descripcion, prioridad = 'media', equipoId, ambienteId, reportadoPor } = input ?? {} as CrearNovedadDTO;
    if (!descripcion || (!equipoId && !ambienteId)) throw new DomainError('VALIDATION_ERROR', 'descripcion y al menos un equipoId o ambienteId son obligatorios');
    if (!['baja', 'media', 'critica'].includes(prioridad)) throw new DomainError('VALIDATION_ERROR', 'Prioridad inválida');
    if (equipoId && !this.repository.equipos.some(e => e.id === equipoId)) throw new DomainError('NOT_FOUND', 'Equipo no encontrado');
    if (ambienteId && !this.repository.ambientes.some(a => a.id === ambienteId)) throw new DomainError('NOT_FOUND', 'Ambiente no encontrado');
    const incident: Novedad = { id: newId(), descripcion, prioridad, estado: 'pendiente', equipoId, ambienteId, reportadoPor, creadoEn: new Date().toISOString() };
    this.repository.novedades.push(incident);
    return incident;
  }

  public updateIncident(id: string, input: ActualizarNovedadDTO): Novedad {
    const incident = this.require(this.repository.novedades.find(n => n.id === id), 'Novedad no encontrada');
    if (!input || !(['pendiente', 'en_proceso', 'resuelto'] as string[]).includes(input.estado)) throw new DomainError('VALIDATION_ERROR', 'estado debe ser: pendiente | en_proceso | resuelto');
    incident.estado = input.estado;
    return incident;
  }

  public dashboard() {
    return {
      usuarios: this.repository.usuarios.filter(u => !u.eliminado).length,
      ambientesActivos: this.repository.ambientes.filter(a => a.estado === 'operativo').length,
      equiposOperativos: this.repository.equipos.filter(e => e.estado === 'operativo').length,
      novedadesCriticasSinResolver: this.repository.novedades.filter(n => n.prioridad === 'critica' && n.estado !== 'resuelto').length
    };
  }
}
