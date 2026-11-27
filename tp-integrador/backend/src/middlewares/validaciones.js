const { CATEGORIAS } = require('../config/constants');

const falla = (res, errores) => res.status(400).json({ ok: false, errores });
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');
const textoMin = (t, n) => typeof t === 'string' && t.trim().length >= n;

exports.validarId = (req, res, next) =>
  Number.isInteger(+req.params.id) && +req.params.id > 0 ? next() : falla(res, ['El id debe ser un entero positivo']);

exports.validarIdImagen = (req, res, next) =>
  Number.isInteger(+req.params.idImagen) && +req.params.idImagen > 0 ? next() : falla(res, ['El id de la imagen debe ser un entero positivo']);

// IMPORTANTE: va DESPUÉS de multer, porque multer es quien llena req.body y req.files
exports.validarProducto = (req, res, next) => {
  const { nombre, categoria, precio } = req.body;
  const e = [];
  if (!textoMin(nombre, 3)) e.push('El nombre debe tener al menos 3 caracteres');
  if (!CATEGORIAS.includes(categoria)) e.push(`La categoría debe ser: ${CATEGORIAS.join(' o ')}`);
  if (isNaN(precio) || Number(precio) <= 0) e.push('El precio debe ser un número mayor a 0');
  if (req.method === 'POST' && (!req.files || req.files.length === 0)) e.push('Subí al menos una imagen');
  e.length ? falla(res, e) : next();
};

exports.validarVenta = (req, res, next) => {
  const { nombre_usuario, items } = req.body;
  const e = [];
  if (!textoMin(nombre_usuario, 2)) e.push('El nombre del usuario es obligatorio');
  if (!Array.isArray(items) || items.length === 0) e.push('El carrito no puede estar vacío');
  else {
    const vistos = new Set();
    items.forEach((it, i) => {
      if (!Number.isInteger(it.id_producto) || it.id_producto < 1) e.push(`Item ${i + 1}: id_producto inválido`);
      if (!Number.isInteger(it.cantidad) || it.cantidad < 1 || it.cantidad > 99) e.push(`Item ${i + 1}: cantidad entre 1 y 99`);
      if (vistos.has(it.id_producto)) e.push(`Item ${i + 1}: producto repetido`);
      vistos.add(it.id_producto);
    });
  }
  e.length ? falla(res, e) : next();
};

exports.validarUsuario = (req, res, next) => {
  const { nombre, email, password } = req.body;
  const e = [];
  if (!textoMin(nombre, 2)) e.push('El nombre es obligatorio');
  if (!emailOk(email)) e.push('El email no es válido');
  if (!textoMin(password, 6)) e.push('La contraseña debe tener al menos 6 caracteres');
  e.length ? falla(res, e) : next();
};

exports.validarEncuesta = (req, res, next) => {
  const { comentario, email, puntuacion } = req.body;
  const e = [];
  if (!textoMin(comentario, 10)) e.push('El comentario debe tener al menos 10 caracteres');
  if (!emailOk(email)) e.push('El email no es válido');
  const p = Number(puntuacion);
  if (!Number.isInteger(p) || p < 1 || p > 10) e.push('La puntuación debe ser un entero entre 1 y 10');
  e.length ? falla(res, e) : next();
};
