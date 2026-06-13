const jwt = require('jsonwebtoken');
const User = require('../models/User');

const requireAuth = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_signing_key_change_me_in_production');

      req.user = await User.findById(decoded.userId || decoded.id);
      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      if (req.user.status === 'disabled') {
        return res.status(403).json({ message: 'Access denied. Account is disabled.' });
      }

      next();
    } catch (error) {
      console.error('JWT verification error:', error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

const requireConsultant = (req, res, next) => {
  if (req.user && req.user.role === 'consultant') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Consultant role required.' });
  }
};

const requireOrganizationAccess = (req, res, next) => {
  if (req.user && req.user.organization) {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Organization context missing.' });
  }
};

// Maintain compatibility with previous routing references
const protect = requireAuth;
const admin = requireAdmin;
const consultantOnly = requireConsultant;

module.exports = {
  requireAuth,
  requireAdmin,
  requireConsultant,
  requireOrganizationAccess,
  protect,
  admin,
  consultantOnly
};
