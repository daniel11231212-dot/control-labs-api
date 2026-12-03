import { Router } from 'express';
import { ControlLabsController as c } from '../controllers/control-labs.controller';

const router = Router();
router.get('/', c.listIncidents);
router.post('/', c.createIncident);
router.patch('/:id', c.updateIncident);
export default router;
