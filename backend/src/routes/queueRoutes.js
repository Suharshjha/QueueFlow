import express from 'express';
import * as queueController from '../controllers/queueController.js';
import { createQueueValidator, updateQueueValidator } from '../validators/queue.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection to all queue endpoints
router.use(protect);

router.route('/')
  .get(queueController.getQueues)
  .post(validate(createQueueValidator), queueController.createQueue);

router.route('/:id')
  .get(queueController.getQueueDetails)
  .put(validate(updateQueueValidator), queueController.updateQueue)
  .delete(queueController.deleteQueue);

router.get('/:id/metrics', queueController.getMetrics);

export default router;
