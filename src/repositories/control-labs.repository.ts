import { Usuario, Ambiente, Equipo, Novedad } from '../models/types';

export interface ControlLabsRepository {
  usuarios: Usuario[];
  ambientes: Ambiente[];
  equipos: Equipo[];
  novedades: Novedad[];
}

export class MemoryControlLabsRepository implements ControlLabsRepository {
  public usuarios: Usuario[] = [];
  public ambientes: Ambiente[] = [];
  public equipos: Equipo[] = [];
  public novedades: Novedad[] = [];
}
