import { Request, Response, NextFunction } from 'express';
import { controlLabsService } from '../container';

const run = (action: () => unknown, status = 200) => (_req: Request, res: Response, next: NextFunction): void => {
  try { res.status(status).json(action()); } catch (error) { next(error); }
};

export const ControlLabsController = {
  listUsers: run(() => controlLabsService.listUsers()),
  createUser: runFromBody((body) => controlLabsService.createUser(body), 201),
  getUser: (req: Request<{id:string}>, res: Response, next: NextFunction) => {
    try { res.json(controlLabsService.getUser(req.params.id)); } catch (error) { next(error); }
  },
  updateUser: (req: Request<{id:string}>, res: Response, next: NextFunction) => {
    try { res.json(controlLabsService.updateUser(req.params.id, req.body)); } catch (error) { next(error); }
  },
  deleteUser: (req: Request<{id:string}>, res: Response, next: NextFunction) => {
    try { controlLabsService.deleteUser(req.params.id); res.status(204).send(); } catch (error) { next(error); }
  },
  listRooms: run(() => controlLabsService.listRooms()),
  createRoom: runFromBody((body) => controlLabsService.createRoom(body), 201),
  updateRoom: (req: Request<{id:string}>, res: Response, next: NextFunction) => {
    try { res.json(controlLabsService.updateRoom(req.params.id, req.body)); } catch (error) { next(error); }
  },
  listEquipment: (req: Request, res: Response, next: NextFunction) => {
    try { res.json(controlLabsService.listEquipment(typeof req.query.ambienteId === 'string' ? req.query.ambienteId : undefined)); } catch (error) { next(error); }
  },
  createEquipment: runFromBody((body) => controlLabsService.createEquipment(body), 201),
  updateEquipment: (req: Request<{id:string}>, res: Response, next: NextFunction) => {
    try { res.json(controlLabsService.updateEquipment(req.params.id, req.body)); } catch (error) { next(error); }
  },
  listIncidents: run(() => controlLabsService.listIncidents()),
  createIncident: runFromBody((body) => controlLabsService.createIncident(body), 201),
  updateIncident: (req: Request<{id:string}>, res: Response, next: NextFunction) => {
    try { res.json(controlLabsService.updateIncident(req.params.id, req.body)); } catch (error) { next(error); }
  },
  dashboard: run(() => controlLabsService.dashboard())
};

function runFromBody(action: (body: any) => unknown, status = 200) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try { res.status(status).json(action(req.body)); } catch (error) { next(error); }
  };
}
