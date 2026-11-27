const fs = require('fs');
const path = require('path');
const { Producto, ImagenProducto } = require('../models');

// Imágenes de cada producto, ordenadas.
// separate: true -> las trae con una consulta aparte, así limit/offset de la paginación no se rompen con el JOIN
const incluirImagenes = { model: ImagenProducto, as: 'imagenes', separate: true, order: [['orden', 'ASC'], ['id', 'ASC']] };

// GET /api/productos?categoria=&pagina=&limite=   (paginación)
exports.listar = async (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
  const limite = Math.min(Math.max(parseInt(req.query.limite) || 6, 1), 50);
  const where = {};
  if (req.query.categoria) where.categoria = req.query.categoria;
  // El público solo ve activos. Un admin logueado puede pedir ?todos=1
  if (!(req.query.todos === '1' && req.session.admin)) where.activo = true;

  const { count, rows } = await Producto.findAndCountAll({
    where, include: [incluirImagenes], limit: limite, offset: (pagina - 1) * limite, order: [['id', 'ASC']]
  });
  res.json({ ok: true, pagina, limite, total: count, paginas: Math.ceil(count / limite), productos: rows });
};

// GET /api/productos/:id
exports.obtener = async (req, res) => {
  const p = await Producto.findByPk(req.params.id, { include: [incluirImagenes] });
  if (!p) return res.status(404).json({ ok: false, errores: ['Producto no encontrado'] });
  res.json({ ok: true, producto: p });
};

// POST /api/productos  (multipart/form-data con el campo "imagenes": de 1 a 5 archivos)
exports.crear = async (req, res) => {
  const { nombre, categoria, precio } = req.body;
  const producto = await Producto.create({ nombre: nombre.trim(), categoria, precio, activo: true });
  await ImagenProducto.bulkCreate(req.files.map((f, i) => ({
    id_producto: producto.id, ruta: `/uploads/${f.filename}`, orden: i
  })));
  const completo = await Producto.findByPk(producto.id, { include: [incluirImagenes] });
  res.status(201).json({ ok: true, producto: completo });
};

// PUT /api/productos/:id
exports.actualizar = async (req, res) => {
  const p = await Producto.findByPk(req.params.id);
  if (!p) return res.status(404).json({ ok: false, errores: ['Producto no encontrado'] });
  const { nombre, categoria, precio } = req.body;
  p.nombre = nombre.trim(); p.categoria = categoria; p.precio = precio;
  await p.save();
  // Si no sube imágenes, conserva las anteriores; si sube, se AGREGAN a las existentes
  if (req.files && req.files.length) {
    const base = await ImagenProducto.count({ where: { id_producto: p.id } });
    await ImagenProducto.bulkCreate(req.files.map((f, i) => ({
      id_producto: p.id, ruta: `/uploads/${f.filename}`, orden: base + i
    })));
  }
  const completo = await Producto.findByPk(p.id, { include: [incluirImagenes] });
  res.json({ ok: true, producto: completo });
};

// DELETE /api/productos/:id  -> BAJA LÓGICA (no borra la fila)
exports.baja = async (req, res) => {
  const p = await Producto.findByPk(req.params.id);
  if (!p) return res.status(404).json({ ok: false, errores: ['Producto no encontrado'] });
  p.activo = false; await p.save();
  res.json({ ok: true, producto: p });
};

// PATCH /api/productos/:id/activar
exports.activar = async (req, res) => {
  const p = await Producto.findByPk(req.params.id);
  if (!p) return res.status(404).json({ ok: false, errores: ['Producto no encontrado'] });
  p.activo = true; await p.save();
  res.json({ ok: true, producto: p });
};

// DELETE /api/productos/:id/imagenes/:idImagen  -> borra UNA imagen suelta (la fila de imagenes_producto)
exports.quitarImagen = async (req, res) => {
  const { id, idImagen } = req.params;
  const img = await ImagenProducto.findOne({ where: { id: idImagen, id_producto: id } });
  if (!img) return res.status(404).json({ ok: false, errores: ['Imagen no encontrada'] });
  // Un producto siempre tiene que conservar al menos una imagen
  if (await ImagenProducto.count({ where: { id_producto: id } }) <= 1)
    return res.status(400).json({ ok: false, errores: ['El producto debe conservar al menos una imagen'] });
  await img.destroy();
  // Si era un archivo subido, también se borra del disco (las URLs externas no tienen archivo)
  if (img.ruta.startsWith('/uploads/'))
    fs.unlink(path.join(__dirname, '../../public/uploads', path.basename(img.ruta)), () => {});
  res.json({ ok: true });
};
