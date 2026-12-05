function checkAdmin(req, res, next) {
  if (!process.env.ADMIN_KEY) {
    return res.status(503).json({ error: 'Admin authentication is not configured' });
  }
  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

module.exports = checkAdmin;
