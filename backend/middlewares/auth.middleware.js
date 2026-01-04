const jwt = require('jsonwebtoken');

// Main authentication middleware
const protect = function (req, res, next) {
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({ message: 'No token provided' });
  const parts = header.split(' ');
  if(parts.length !== 2) return res.status(401).json({ message: 'Token error' });
  const [scheme, token] = parts;
  if(!/^Bearer$/i.test(scheme)) return res.status(401).json({ message: 'Malformed token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Admin-only middleware
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
};

// Export both middlewares and maintain backward compatibility
module.exports = protect;
module.exports.protect = protect;
module.exports.isAdmin = isAdmin;
