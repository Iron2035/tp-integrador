const router = require('express').Router();
const { wrap } = require('../middlewares/errores');
const { requiereAdminVista } = require('../middlewares/auth');
const admin = require('../controllers/admin.controller');

router.get('/login', admin.loginVista);
router.post('/login', wrap(admin.login));
router.get('/logout', admin.logout);

router.get('/dashboard', requiereAdminVista, wrap(admin.dashboard));
router.get('/productos/nuevo', requiereAdminVista, admin.formNuevo);
router.get('/productos/:id/editar', requiereAdminVista, wrap(admin.formEditar));
router.get('/registros', requiereAdminVista, wrap(admin.registros));

module.exports = router;
