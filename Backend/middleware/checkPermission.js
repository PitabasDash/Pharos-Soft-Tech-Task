module.exports = (moduleKey, actionKey) => (req, res, next) => {
  const permissions = req.user.permissions || {};

  if (req.user.role === 'superadmin') return next(); // Full access

  const modulePerms = permissions[moduleKey];
  if (modulePerms && modulePerms[actionKey]) return next();

  return res.status(403).json({
    message: `Permission denied: [${actionKey}] on [${moduleKey}]`
  });
};
