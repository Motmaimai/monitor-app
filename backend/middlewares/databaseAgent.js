const crypto = require('crypto');

// Optional shared key for the existing agent ingestion routes. Configure backend
// and agent together; existing installations keep their current protocol otherwise.
module.exports = (req, res, next) => {
  const expected = process.env.DATABASE_AGENT_KEY;
  if (!expected) return next();
  const supplied = req.headers['x-database-agent-key'];
  if (typeof supplied !== 'string') return res.status(401).json({ success: false, message: 'Agent authentication required' });
  const digest = (value) => crypto.createHash('sha256').update(value).digest();
  if (!crypto.timingSafeEqual(digest(supplied), digest(expected))) {
    return res.status(401).json({ success: false, message: 'Invalid agent authentication' });
  }
  next();
};
