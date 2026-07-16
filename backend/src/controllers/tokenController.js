import * as tokenService from '../services/tokenService.js';

export const addToken = async (req, res, next) => {
  try {
    const { queueId, customerName } = req.body;
    const token = await tokenService.addToken(queueId, customerName, req.user._id);
    res.status(201).json({
      status: 'success',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};

export const getTokens = async (req, res, next) => {
  try {
    const { queueId } = req.params;
    const { status, search } = req.query;
    const tokens = await tokenService.getQueueTokens(queueId, req.user._id, { status, search });
    res.status(200).json({
      status: 'success',
      data: { tokens },
    });
  } catch (error) {
    next(error);
  }
};

export const serveNext = async (req, res, next) => {
  try {
    const { queueId } = req.body;
    const token = await tokenService.serveNextToken(queueId, req.user._id);
    res.status(200).json({
      status: 'success',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelToken = async (req, res, next) => {
  try {
    const token = await tokenService.cancelToken(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};

export const moveUp = async (req, res, next) => {
  try {
    const token = await tokenService.moveTokenUp(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};

export const moveDown = async (req, res, next) => {
  try {
    const token = await tokenService.moveTokenDown(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};
