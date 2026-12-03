import { Router } from 'express';
import { ControlLabsController as c } from '../controllers/control-labs.controller';

const router = Router();
router.get('/', c.listEquipment);
router.post('/', c.createEquipment);
router.patch('/:id', c.updateEquipment);
export default router;
