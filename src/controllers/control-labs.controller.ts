
import { Request, Response, NextFunction } from 'express';
import { controlLabsService } from '../container';

const run = (action: () => Promise<unknown> | unknown, status = 200) =>
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(status).json(await action());
    } catch (error) {
      next(error);
    }
  };

const runFromBody = (action: (body: any) => Promise<unknown> | unknown, status = 200) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(status).json(await action(req.body));
    } catch (error) {
      next(error);
    }
  };

const runFromId = (action: (id: string) => Promise<unknown> | unknown, status = 200) =>
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await action(req.params.id);
      if (status === 204) {
        res.status(204).send();
        return;
      }
      res.status(status).json(result);
    } catch (error) {
      next(error);
    }
  };

export const ControlLabsController = {
  listUsers: run(() => controlLabsService.listUsers()),
  createUser: runFromBody(body => controlLabsService.createUser(body), 201),
  getUser: runFromId(id => controlLabsService.getUser(id)),
  updateUser: (req: Request<{ id: string }>, res: Response, next: NextFunction) =>
    runFromBody(body => controlLabsService.updateUser(req.params.id, body))(req, res, next),
  deleteUser: runFromId(id => controlLabsService.deleteUser(id), 204),
  listRooms: run(() => controlLabsService.listRooms()),
  createRoom: runFromBody(body => controlLabsService.createRoom(body), 201),
  updateRoom: (req: Request<{ id: string }>, res: Response, next: NextFunction) =>
    runFromBody(body => controlLabsService.updateRoom(req.params.id, body))(req, res, next),
  listEquipment: (req: Request, res: Response, next: NextFunction) =>
    run(() => controlLabsService.listEquipment(
      typeof req.query.ambienteId === 'string' ? req.query.ambienteId : undefined
    ))(req, res, next),
  createEquipment: runFromBody(body => controlLabsService.createEquipment(body), 201),
  updateEquipment: (req: Request<{ id: string }>, res: Response, next: NextFunction) =>
    runFromBody(body => controlLabsService.updateEquipment(req.params.id, body))(req, res, next),
  listIncidents: run(() => controlLabsService.listIncidents()),
  createIncident: runFromBody(body => controlLabsService.createIncident(body), 201),
  updateIncident: (req: Request<{ id: string }>, res: Response, next: NextFunction) =>
    runFromBody(body => controlLabsService.updateIncident(req.params.id, body))(req, res, next),
  dashboard: run(() => controlLabsService.dashboard())
};
