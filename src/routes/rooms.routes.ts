import { Router } from 'express';
import { ControlLabsController as c } from '../controllers/control-labs.controller';

const router = Router();
router.get('/', c.listRooms);
router.post('/', c.createRoom);
router.patch('/:id', c.updateRoom);
export default router;
