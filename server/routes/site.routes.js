import { Router } from 'express';
import * as c from '../controller/site.controller.js';

const router = Router();
router.get('/', c.getPublic);

export default router;
