const bcrypt = require('bcrypt');
const { QueryTypes } = require('sequelize');
const { sequelize, Usuario, Producto, ImagenProducto, Venta, LogSesion } = require('../models');
const { CATEGORIAS } = require('../config/constants');

// Trae las imágenes de cada producto, ordenadas (separate: true -> consulta aparte, sin romper limit/offset)
const incluirImagenes = { model: ImagenProducto, as: 'imagenes', separate: true, order: [['orden', 'ASC'], ['id', 'ASC']] };

// ---- Login ----
exports.loginVista = (req, res) => {
  if (req.session.admin) return res.redirect('/admin/dashboard');
  res.render('login', { error: null });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await Usuario.findOne({ where: { email: email || '', es_admin: true } });
  // Mismo mensaje si falla el mail o la clave (no revelar cuál estuvo mal)
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).render('login', { error: 'Email o contraseña incorrectos' });

  req.session.admin = { id: user.id, nombre: user.nombre };
  await LogSesion.create({ id_usuario: user.id, email: user.email }); // LOG de inicio de sesión
  res.redirect('/admin/dashboard');
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/admin/login'));

// ---- Dashboard / formularios ----
exports.dashboard = async (req, res) => {
  const productos = await Producto.findAll({ include: [incluirImagenes], order: [['id', 'ASC']] });
  const porCategoria = {};
  productos.forEach(p => (porCategoria[p.categoria] = porCategoria[p.categoria] || []).push(p));
  res.render('dashboard', { categorias: CATEGORIAS, porCategoria });
};

exports.formNuevo = (req, res) => res.render('producto-form', { producto: null, categorias: CATEGORIAS });

exports.formEditar = async (req, res) => {
  const producto = await Producto.findByPk(req.params.id, { include: [incluirImagenes] });
  if (!producto) return res.redirect('/admin/dashboard');
  res.render('producto-form', { producto, categorias: CATEGORIAS });
};

// ---- Registros (extra de final) ----
exports.registros = async (req, res) => {
  const q = sql => sequelize.query(sql, { type: QueryTypes.SELECT });
  const [topProductos, topVentas, logs, porCategoria, resumenVentas, resumenEncuestas] = await Promise.all([
    q(`SELECT p.nombre, p.categoria, SUM(vp.cantidad) AS unidades
         FROM ventas_productos vp JOIN productos p ON p.id = vp.id_producto
        GROUP BY p.id, p.nombre, p.categoria ORDER BY unidades DESC LIMIT 10`),
    Venta.findAll({ order: [['precio_total', 'DESC']], limit: 10 }),
    LogSesion.findAll({ order: [['fecha', 'DESC']], limit: 20 }),
    q(`SELECT p.categoria, SUM(vp.cantidad) AS unidades, SUM(vp.cantidad * vp.precio_unitario) AS recaudado
         FROM ventas_productos vp JOIN productos p ON p.id = vp.id_producto GROUP BY p.categoria`),
    q(`SELECT COUNT(*) AS cantidad, COALESCE(SUM(precio_total),0) AS total, COALESCE(AVG(precio_total),0) AS promedio FROM ventas`),
    q(`SELECT COUNT(*) AS cantidad, COALESCE(AVG(puntuacion),0) AS promedio FROM encuestas`)
  ]);
  res.render('registros', {
    topProductos, topVentas, logs, porCategoria, resumenVentas: resumenVentas[0], resumenEncuestas: resumenEncuestas[0]
  });
};
