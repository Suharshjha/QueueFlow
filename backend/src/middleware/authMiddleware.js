import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/errors.js';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedError('You are not logged in. Please log in to get access.');
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_session_key_change_me_in_production');

    // Check if manager still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      throw new UnauthorizedError('The manager belonging to this session no longer exists.');
    }

    // Grant access to protected route
    req.user = currentUser;
    next();
  } catch (error) {
    next(error);
  }
};
