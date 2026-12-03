import { Router } from 'express';
import { ControlLabsController as c } from '../controllers/control-labs.controller';

const router = Router();
router.get('/', c.listUsers);
router.post('/', c.createUser);
router.get('/:id', c.getUser);
router.patch('/:id', c.updateUser);
router.delete('/:id', c.deleteUser);
export default router;
