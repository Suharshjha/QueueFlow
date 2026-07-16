import Queue from '../models/Queue.js';
import Token from '../models/Token.js';
import mongoose from 'mongoose';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors.js';

export const createQueue = async (name, managerId, status = 'active') => {
  return Queue.create({ name, manager: managerId, status });
};

export const getQueues = async (managerId, options = {}) => {
  const { status, sortBy = 'createdAt', order = 'desc', page = 1, limit = 10 } = options;

  const filter = { manager: managerId };
  if (status) {
    filter.status = status;
  }

  const sortOrder = order === 'desc' ? -1 : 1;
  const sort = { [sortBy]: sortOrder };

  const skip = (page - 1) * limit;

  const [queues, total] = await Promise.all([
    Queue.find(filter).sort(sort).skip(skip).limit(Number(limit)),
    Queue.countDocuments(filter),
  ]);

  return {
    queues,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getQueueById = async (queueId, managerId) => {
  const queue = await Queue.findById(queueId);
  if (!queue) {
    throw new NotFoundError('Queue not found.');
  }

  if (queue.manager.toString() !== managerId.toString()) {
    throw new ForbiddenError('You are not authorized to view this queue.');
  }

  return queue;
};

export const updateQueue = async (queueId, managerId, updateData) => {
  const queue = await getQueueById(queueId, managerId);
  
  if (updateData.name) queue.name = updateData.name;
  if (updateData.status) queue.status = updateData.status;

  return queue.save();
};

export const deleteQueue = async (queueId, managerId) => {
  const queue = await getQueueById(queueId, managerId);
  
  // Cascade delete/cancel associated tokens
  await Token.deleteMany({ queue: queueId });
  await Queue.deleteOne({ _id: queueId });

  return { success: true };
};

export const getQueueMetrics = async (queueId, managerId) => {
  // Validate ownership first
  await getQueueById(queueId, managerId);

  // 1. Total waiting
  const totalWaiting = await Token.countDocuments({ queue: queueId, status: 'waiting' });

  // 2. Average wait time (of completed/serving tokens, in minutes)
  const completedTokens = await Token.find({
    queue: queueId,
    status: { $in: ['completed', 'serving'] },
    servedAt: { $exists: true },
  }).select('createdAt servedAt');

  let avgWaitTime = 0;
  let longestWait = 0;

  if (completedTokens.length > 0) {
    const totalWait = completedTokens.reduce((sum, token) => {
      const waitMs = new Date(token.servedAt) - new Date(token.createdAt);
      const waitMin = Math.max(0, Math.round(waitMs / 60000));
      if (waitMin > longestWait) longestWait = waitMin;
      return sum + waitMin;
    }, 0);
    avgWaitTime = Math.round(totalWait / completedTokens.length);
  }

  // If there are currently waiting tokens, recalculate longest wait to see if someone in the queue has been waiting longer
  const oldestWaitingToken = await Token.findOne({ queue: queueId, status: 'waiting' })
    .sort({ sequenceOrder: 1 })
    .select('createdAt');

  if (oldestWaitingToken) {
    const currentWait = Math.round((new Date() - new Date(oldestWaitingToken.createdAt)) / 60000);
    if (currentWait > longestWait) {
      longestWait = currentWait;
    }
  }

  // 3. Current serving token details
  const currentServing = await Token.findOne({ queue: queueId, status: 'serving' })
    .sort({ servedAt: -1 });

  // 4. Trend analysis (Count tokens grouped by hour created in the last 24 hours)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const hourlyTrendData = await Token.aggregate([
    {
      $match: {
        queue: new mongoose.Types.ObjectId(queueId),
        createdAt: { $gte: oneDayAgo },
      },
    },
    {
      $group: {
        _id: { $hour: '$createdAt' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  // Format hourly trend data for recharts
  const trend = Array.from({ length: 24 }, (_, i) => {
    const hour = (new Date().getHours() - 23 + i + 24) % 24;
    const match = hourlyTrendData.find((t) => t._id === hour);
    return {
      hour: `${hour.toString().padStart(2, '0')}:00`,
      tokens: match ? match.count : 0,
    };
  });

  // 5. Recent activity log
  const recentTokens = await Token.find({ queue: queueId })
    .sort({ updatedAt: -1 })
    .limit(5);

  const recentActivity = recentTokens.map((token) => {
    let action = 'Registered';
    let time = token.createdAt;

    if (token.status === 'serving') {
      action = 'Started serving';
      time = token.servedAt || token.updatedAt;
    } else if (token.status === 'completed') {
      action = 'Completed service';
      time = token.servedAt || token.updatedAt;
    } else if (token.status === 'cancelled') {
      action = 'Cancelled ticket';
      time = token.cancelledAt || token.updatedAt;
    }

    return {
      tokenId: token._id,
      tokenNumber: token.tokenNumber,
      customerName: token.customerName,
      action,
      timestamp: time,
      status: token.status,
    };
  });

  return {
    totalWaiting,
    averageWaitTime: avgWaitTime,
    longestWait,
    currentServing: currentServing ? {
      id: currentServing._id,
      tokenNumber: currentServing.tokenNumber,
      customerName: currentServing.customerName,
    } : null,
    trend,
    recentActivity,
  };
};
