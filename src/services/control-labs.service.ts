
import { ControlLabsRepository } from '../repositories/control-labs.repository';
import { DomainError } from '../errors/domain.error';
import {
  CrearUsuarioDTO,
  ActualizarUsuarioDTO,
  CrearAmbienteDTO,
  ActualizarAmbienteDTO,
  CrearEquipoDTO,
  ActualizarEquipoDTO,
  CrearNovedadDTO,
  ActualizarNovedadDTO
} from '../dtos/control-labs.dto';

export class ControlLabsService {
  constructor(private readonly repository: ControlLabsRepository) {}

  async listUsers() {
    return this.repository.users.findMany({
      orderBy: { created_at: 'desc' }
    });
  }

  async createUser(input: CrearUsuarioDTO) {
    if (!input.nombre || !input.email || !input.rol) {
      throw new DomainError('VALIDATION_ERROR', 'nombre, email y rol son obligatorios');
    }

    const existing = await this.repository.users.findUnique({
      where: { email: input.email }
    });

    if (existing) {
      throw new DomainError('CONFLICT', 'El email ya está registrado');
    }

    return this.repository.users.create({
      data: {
        nombre: input.nombre,
        email: input.email,
        rol: input.rol,
        activo: true
      }
    });
  }

  async getUser(id: string) {
    const user = await this.repository.users.findUnique({ where: { id } });

    if (!user) throw new DomainError('NOT_FOUND', 'Usuario no encontrado');

    return user;
  }

  async updateUser(id: string, input: ActualizarUsuarioDTO) {
    await this.getUser(id);

    return this.repository.users.update({
      where: { id },
      data: input
    });
  }

  async deleteUser(id: string) {
    await this.getUser(id);

    return this.repository.users.update({
      where: { id },
      data: { activo: false }
    });
  }

  async listRooms() {
    return this.repository.rooms.findMany({
      orderBy: { nombre: 'asc' }
    });
  }

  async createRoom(input: CrearAmbienteDTO) {
    if (!input.nombre || !input.bloque || !Number.isInteger(input.capacidad_pcs) || input.capacidad_pcs <= 0) {
      throw new DomainError('VALIDATION_ERROR', 'nombre, bloque y capacidad_pcs válida son obligatorios');
    }

    return this.repository.rooms.create({
      data: {
        nombre: input.nombre,
        bloque: input.bloque,
        capacidad_pcs: input.capacidad_pcs
      }
    });
  }

  async updateRoom(id: string, input: ActualizarAmbienteDTO) {
    const room = await this.repository.rooms.findUnique({ where: { id } });

    if (!room) throw new DomainError('NOT_FOUND', 'Ambiente no encontrado');

    return this.repository.rooms.update({
      where: { id },
      data: input
    });
  }

  async listEquipment(roomId?: string) {
    return this.repository.equipment.findMany({
      where: roomId ? { room_id: roomId } : undefined,
      include: { rooms: true },
      orderBy: { tipo: 'asc' }
    });
  }

  async createEquipment(input: CrearEquipoDTO) {
    if (!input.placa_sena || !input.codigo_activo || !input.tipo || !input.room_id) {
      throw new DomainError('VALIDATION_ERROR', 'placa_sena, codigo_activo, tipo y room_id son obligatorios');
    }

    const room = await this.repository.rooms.findUnique({
      where: { id: input.room_id }
    });

    if (!room) throw new DomainError('NOT_FOUND', 'Ambiente no encontrado');

    return this.repository.equipment.create({
      data: {
        placa_sena: input.placa_sena,
        codigo_activo: input.codigo_activo,
        tipo: input.tipo,
        room_id: input.room_id
      }
    });
  }

  async updateEquipment(id: string, input: ActualizarEquipoDTO) {
    const equipment = await this.repository.equipment.findUnique({ where: { id } });

    if (!equipment) throw new DomainError('NOT_FOUND', 'Equipo no encontrado');

    return this.repository.equipment.update({
      where: { id },
      data: input
    });
  }

  async listIncidents() {
    const incidents = await this.repository.incidents.findMany({
      include: {
        equipment: true,
        users: true
      },
      orderBy: { created_at: 'desc' }
    });

    return incidents.map(incident => ({
      ...incident,
      id: incident.id.toString()
    }));
  }

  async createIncident(input: CrearNovedadDTO) {
    if (!input.descripcion || !input.equipment_id || !input.reported_by) {
      throw new DomainError('VALIDATION_ERROR', 'descripcion, equipment_id y reported_by son obligatorios');
    }

    const equipment = await this.repository.equipment.findUnique({
      where: { id: input.equipment_id }
    });

    if (!equipment) throw new DomainError('NOT_FOUND', 'Equipo no encontrado');

    const user = await this.repository.users.findUnique({
      where: { id: input.reported_by }
    });

    if (!user) throw new DomainError('NOT_FOUND', 'Usuario reportante no encontrado');

    const incident = await this.repository.incidents.create({
      data: {
        descripcion: input.descripcion,
        prioridad: input.prioridad ?? 'MEDIA',
        equipment_id: input.equipment_id,
        reported_by: input.reported_by
      }
    });

    return {
      ...incident,
      id: incident.id.toString()
    };
  }

  async updateIncident(id: string, input: ActualizarNovedadDTO) {
    if (!/^\d+$/.test(id)) {
      throw new DomainError('VALIDATION_ERROR', 'El identificador de la novedad no es válido');
    }

    const incidentId = BigInt(id);

    const incident = await this.repository.incidents.findUnique({
      where: { id: incidentId }
    });

    if (!incident) throw new DomainError('NOT_FOUND', 'Novedad no encontrada');

    const updatedIncident = await this.repository.incidents.update({
      where: { id: incidentId },
      data: { estado: input.estado }
    });

    return {
      ...updatedIncident,
      id: updatedIncident.id.toString()
    };
  }

  async dashboard() {
    const [
      usuarios,
      ambientesActivos,
      equiposOperativos,
      novedadesCriticasSinResolver
    ] = await Promise.all([
      this.repository.users.count({ where: { activo: true } }),
      this.repository.rooms.count({ where: { estado: 'OPERATIVO' } }),
      this.repository.equipment.count({ where: { estado: 'OPERATIVO' } }),
      this.repository.incidents.count({
        where: {
          prioridad: 'ALTA',
          estado: { not: 'RESUELTA' }
        }
      })
    ]);

    return {
      usuarios,
      ambientesActivos,
      equiposOperativos,
      novedadesCriticasSinResolver
    };
  }
}
