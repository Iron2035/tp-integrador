const router = require('express').Router();
const { wrap } = require('../middlewares/errores');
const { requiereAdminApi } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const v = require('../middlewares/validaciones');
const productos = require('../controllers/productos.controller');
const ventas = require('../controllers/ventas.controller');
const usuarios = require('../controllers/usuarios.controller');
const encuestas = require('../controllers/encuestas.controller');

// Productos
router.get('/productos', wrap(productos.listar));
router.get('/productos/:id', v.validarId, wrap(productos.obtener));
router.post('/productos', requiereAdminApi, upload.array('imagenes', 5), v.validarProducto, wrap(productos.crear));
router.put('/productos/:id', requiereAdminApi, v.validarId, upload.array('imagenes', 5), v.validarProducto, wrap(productos.actualizar));
router.delete('/productos/:id', requiereAdminApi, v.validarId, wrap(productos.baja));
router.delete('/productos/:id/imagenes/:idImagen', requiereAdminApi, v.validarId, v.validarIdImagen, wrap(productos.quitarImagen));
router.patch('/productos/:id/activar', requiereAdminApi, v.validarId, wrap(productos.activar));

// Ventas
router.post('/ventas', v.validarVenta, wrap(ventas.crear));
router.get('/ventas', requiereAdminApi, wrap(ventas.listar));
router.get('/ventas/excel', requiereAdminApi, wrap(ventas.excel));

// Usuarios (alta de admin)
router.post('/usuarios', v.validarUsuario, wrap(usuarios.crearAdmin));

// Encuestas
router.post('/encuestas', upload.single('imagen'), v.validarEncuesta, wrap(encuestas.crear));
router.get('/encuestas/excel', requiereAdminApi, wrap(encuestas.excel));

module.exports = router;
