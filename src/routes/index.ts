import { Router } from 'express';
import usersRoutes from './users.routes';
import roomsRoutes from './rooms.routes';
import equipmentRoutes from './equipment.routes';
import incidentsRoutes from './incidents.routes';
import healthRoutes from './health.routes';
import { ControlLabsController } from '../controllers/control-labs.controller';

const router = Router();

router.use('/health', healthRoutes);
router.use('/usuarios', usersRoutes);
router.use('/ambientes', roomsRoutes);
router.use('/equipos', equipmentRoutes);
router.use('/novedades', incidentsRoutes);
router.get('/dashboard/resumen', ControlLabsController.dashboard);

export default router;