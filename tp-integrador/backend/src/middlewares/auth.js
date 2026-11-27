// Protege rutas que renderizan vistas: si no hay sesión, al login
exports.requiereAdminVista = (req, res, next) =>
  req.session.admin ? next() : res.redirect('/admin/login');

// Protege endpoints de la API: si no hay sesión, 401 en JSON
exports.requiereAdminApi = (req, res, next) =>
  req.session.admin ? next() : res.status(401).json({ ok: false, errores: ['No autorizado'] });
