import express from 'express';
import * as tokenController from '../controllers/tokenController.js';
import { createTokenValidator } from '../validators/token.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', validate(createTokenValidator), tokenController.addToken);
router.get('/queue/:queueId', tokenController.getTokens);
router.post('/serve', tokenController.serveNext);
router.post('/:id/cancel', tokenController.cancelToken);
router.post('/:id/up', tokenController.moveUp);
router.post('/:id/down', tokenController.moveDown);

export default router;
