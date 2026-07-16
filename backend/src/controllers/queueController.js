import * as queueService from '../services/queueService.js';

export const createQueue = async (req, res, next) => {
  try {
    const { name, status } = req.body;
    const queue = await queueService.createQueue(name, req.user._id, status);
    res.status(201).json({
      status: 'success',
      data: { queue },
    });
  } catch (error) {
    next(error);
  }
};

export const getQueues = async (req, res, next) => {
  try {
    const { status, sortBy, order, page, limit } = req.query;
    const result = await queueService.getQueues(req.user._id, {
      status,
      sortBy,
      order,
      page,
      limit,
    });
    res.status(200).json({
      status: 'success',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getQueueDetails = async (req, res, next) => {
  try {
    const queue = await queueService.getQueueById(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      data: { queue },
    });
  } catch (error) {
    next(error);
  }
};

export const updateQueue = async (req, res, next) => {
  try {
    const { name, status } = req.body;
    const queue = await queueService.updateQueue(req.params.id, req.user._id, { name, status });
    res.status(200).json({
      status: 'success',
      data: { queue },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQueue = async (req, res, next) => {
  try {
    await queueService.deleteQueue(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      message: 'Queue and all associated tokens have been deleted.',
    });
  } catch (error) {
    next(error);
  }
};

export const getMetrics = async (req, res, next) => {
  try {
    const metrics = await queueService.getQueueMetrics(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      data: { metrics },
    });
  } catch (error) {
    next(error);
  }
};
