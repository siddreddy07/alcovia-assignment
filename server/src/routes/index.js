import { Router } from 'express';
import { resetController } from '../controllers/resetController.js';
import { runTool } from '../controllers/toolController.js';

const router = Router();

router.post('/reset', resetController);
router.post('/tools/:name', runTool);

export default router;
