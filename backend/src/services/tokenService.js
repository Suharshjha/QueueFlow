import Token from '../models/Token.js';
import Queue from '../models/Queue.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors.js';

const verifyQueueOwnership = async (queueId, managerId) => {
  const queue = await Queue.findById(queueId);
  if (!queue) {
    throw new NotFoundError('Queue not found.');
  }
  if (queue.manager.toString() !== managerId.toString()) {
    throw new ForbiddenError('You do not own this queue.');
  }
  return queue;
};

export const addToken = async (queueId, customerName, managerId) => {
  const queue = await verifyQueueOwnership(queueId, managerId);
  if (queue.status === 'closed') {
    throw new BadRequestError('Cannot add tokens to a closed queue.');
  }

  // 1. Calculate sequential token number
  const lastToken = await Token.findOne({ queue: queueId }).sort({ tokenNumber: -1 });
  const tokenNumber = lastToken ? lastToken.tokenNumber + 1 : 1;

  // 2. Calculate sequence order (max sequenceOrder + 1)
  const maxSeqToken = await Token.findOne({ queue: queueId }).sort({ sequenceOrder: -1 });
  const sequenceOrder = maxSeqToken ? maxSeqToken.sequenceOrder + 1 : 1;

  // 3. Estimate wait time: 10 minutes per waiting customer
  const waitingCount = await Token.countDocuments({ queue: queueId, status: 'waiting' });
  const estimatedWait = waitingCount * 10;

  return Token.create({
    tokenNumber,
    customerName,
    queue: queueId,
    sequenceOrder,
    estimatedWait,
    status: 'waiting',
  });
};

export const getQueueTokens = async (queueId, managerId, filters = {}) => {
  await verifyQueueOwnership(queueId, managerId);

  const { status, search } = filters;
  const query = { queue: queueId };

  if (status) {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { customerName: { $regex: search, $options: 'i' } },
      { tokenNumber: isNaN(Number(search)) ? undefined : Number(search) },
    ].filter(Boolean);
  }

  // Sort by sequenceOrder for waiting tokens, or updatedAt for served/cancelled history
  const sort = status === 'waiting' ? { sequenceOrder: 1 } : { updatedAt: -1 };
  return Token.find(query).sort(sort);
};

export const serveNextToken = async (queueId, managerId) => {
  await verifyQueueOwnership(queueId, managerId);

  // 1. Automatically complete any currently serving tokens
  await Token.updateMany(
    { queue: queueId, status: 'serving' },
    { status: 'completed' } // keep servedAt as the original timestamp when they started service
  );

  // 2. Find the next waiting token (lowest sequenceOrder)
  const nextToken = await Token.findOne({ queue: queueId, status: 'waiting' })
    .sort({ sequenceOrder: 1 });

  if (!nextToken) {
    throw new BadRequestError('No customers waiting in the queue.');
  }

  nextToken.status = 'serving';
  nextToken.servedAt = new Date();
  await nextToken.save();

  // 3. Recalculate remaining waiting tokens' estimated wait time
  const waitingTokens = await Token.find({ queue: queueId, status: 'waiting' }).sort({ sequenceOrder: 1 });
  for (let i = 0; i < waitingTokens.length; i++) {
    waitingTokens[i].estimatedWait = i * 10;
    await waitingTokens[i].save();
  }

  return nextToken;
};

export const cancelToken = async (tokenId, managerId) => {
  const token = await Token.findById(tokenId).populate('queue');
  if (!token) {
    throw new NotFoundError('Token ticket not found.');
  }
  
  if (token.queue.manager.toString() !== managerId.toString()) {
    throw new ForbiddenError('You are not authorized to cancel this token.');
  }

  if (token.status === 'completed' || token.status === 'cancelled') {
    throw new BadRequestError(`Cannot cancel a token that is already ${token.status}.`);
  }

  token.status = 'cancelled';
  token.cancelledAt = new Date();
  await token.save();

  // Recalculate estimated wait times of the remaining waiting tokens
  const waitingTokens = await Token.find({ queue: token.queue._id, status: 'waiting' }).sort({ sequenceOrder: 1 });
  for (let i = 0; i < waitingTokens.length; i++) {
    waitingTokens[i].estimatedWait = i * 10;
    await waitingTokens[i].save();
  }

  return token;
};

export const moveTokenUp = async (tokenId, managerId) => {
  const token = await Token.findById(tokenId).populate('queue');
  if (!token) {
    throw new NotFoundError('Token ticket not found.');
  }

  if (token.queue.manager.toString() !== managerId.toString()) {
    throw new ForbiddenError('You are not authorized to modify this token.');
  }

  if (token.status !== 'waiting') {
    throw new BadRequestError('Only waiting tokens can be reordered.');
  }

  // Find the token immediately preceding this one in sequence order
  const previousToken = await Token.findOne({
    queue: token.queue._id,
    status: 'waiting',
    sequenceOrder: { $lt: token.sequenceOrder },
  }).sort({ sequenceOrder: -1 }); // largest sequence order smaller than current

  if (!previousToken) {
    throw new BadRequestError('Token is already at the front of the queue.');
  }

  // Swap sequence order
  const tempOrder = token.sequenceOrder;
  token.sequenceOrder = previousToken.sequenceOrder;
  previousToken.sequenceOrder = tempOrder;

  await Promise.all([token.save(), previousToken.save()]);

  // Recalculate estimated wait times of waiting tokens in new sequence order
  const waitingTokens = await Token.find({ queue: token.queue._id, status: 'waiting' }).sort({ sequenceOrder: 1 });
  for (let i = 0; i < waitingTokens.length; i++) {
    waitingTokens[i].estimatedWait = i * 10;
    await waitingTokens[i].save();
  }

  return token;
};

export const moveTokenDown = async (tokenId, managerId) => {
  const token = await Token.findById(tokenId).populate('queue');
  if (!token) {
    throw new NotFoundError('Token ticket not found.');
  }

  if (token.queue.manager.toString() !== managerId.toString()) {
    throw new ForbiddenError('You are not authorized to modify this token.');
  }

  if (token.status !== 'waiting') {
    throw new BadRequestError('Only waiting tokens can be reordered.');
  }

  // Find the token immediately following this one in sequence order
  const nextToken = await Token.findOne({
    queue: token.queue._id,
    status: 'waiting',
    sequenceOrder: { $gt: token.sequenceOrder },
  }).sort({ sequenceOrder: 1 }); // smallest sequence order larger than current

  if (!nextToken) {
    throw new BadRequestError('Token is already at the back of the queue.');
  }

  // Swap sequence order
  const tempOrder = token.sequenceOrder;
  token.sequenceOrder = nextToken.sequenceOrder;
  nextToken.sequenceOrder = tempOrder;

  await Promise.all([token.save(), nextToken.save()]);

  // Recalculate estimated wait times of waiting tokens in new sequence order
  const waitingTokens = await Token.find({ queue: token.queue._id, status: 'waiting' }).sort({ sequenceOrder: 1 });
  for (let i = 0; i < waitingTokens.length; i++) {
    waitingTokens[i].estimatedWait = i * 10;
    await waitingTokens[i].save();
  }

  return token;
};
