import { body } from 'express-validator';

export const createQueueValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Queue name is required')
    .isLength({ max: 100 })
    .withMessage('Queue name cannot exceed 100 characters'),
  body('status')
    .optional()
    .isIn(['active', 'paused', 'closed'])
    .withMessage('Status must be active, paused, or closed'),
];

export const updateQueueValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Queue name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Queue name cannot exceed 100 characters'),
  body('status')
    .optional()
    .isIn(['active', 'paused', 'closed'])
    .withMessage('Status must be active, paused, or closed'),
];
