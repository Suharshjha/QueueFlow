import { body } from 'express-validator';

export const createTokenValidator = [
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .isLength({ max: 100 })
    .withMessage('Customer name cannot exceed 100 characters'),
  body('queueId')
    .notEmpty()
    .withMessage('Queue ID is required')
    .isMongoId()
    .withMessage('Invalid Queue ID format'),
];
