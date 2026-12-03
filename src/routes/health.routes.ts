import { Router } from 'express';
const router = Router();
router.get('/', (_req, res) => res.status(200).json({
  status: 'success',
  message: 'ControlLabs API operando correctamente',
  timestamp: new Date().toISOString()
}));
export default router;
