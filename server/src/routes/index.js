import { Router } from 'express';
import { resetController } from '../controllers/resetController.js';
import { runTool } from '../controllers/toolController.js';

import { listToolsController } from '../controllers/listToolsController.js';

const router = Router();

router.post('/reset', resetController);
router.get('/tools', listToolsController);
router.post('/tools/:name', runTool);

export default router;
