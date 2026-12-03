
import { prisma } from '../db/prisma';

export class ControlLabsRepository {
  public readonly users = prisma.users;
  public readonly rooms = prisma.rooms;
  public readonly equipment = prisma.equipment;
  public readonly incidents = prisma.incidents;
  public readonly loans = prisma.loans;
}
