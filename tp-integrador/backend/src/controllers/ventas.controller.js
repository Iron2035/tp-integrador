const ExcelJS = require('exceljs');
const { sequelize, Venta, Producto, VentaProducto } = require('../models');

// POST /api/ventas  { nombre_usuario, items: [{ id_producto, cantidad }] }
// El precio se calcula en el SERVIDOR con los datos de la BD (nunca confiar en el precio que manda el cliente)
exports.crear = async (req, res) => {
  const { nombre_usuario, items } = req.body;
  const ids = items.map(i => i.id_producto);
  const productos = await Producto.findAll({ where: { id: ids, activo: true } });
  if (productos.length !== ids.length)
    return res.status(400).json({ ok: false, errores: ['Hay productos inexistentes o inactivos en el carrito'] });

  const t = await sequelize.transaction(); // o se guarda todo o no se guarda nada
  try {
    const venta = await Venta.create({ nombre_usuario: nombre_usuario.trim(), precio_total: 0 }, { transaction: t });
    let total = 0;
    const detalle = [];
    for (const it of items) {
      const p = productos.find(x => x.id === it.id_producto);
      const subtotal = Number(p.precio) * it.cantidad;
      total += subtotal;
      await VentaProducto.create(
        { id_venta: venta.id, id_producto: p.id, cantidad: it.cantidad, precio_unitario: p.precio }, { transaction: t });
      detalle.push({ nombre: p.nombre, cantidad: it.cantidad, precio_unitario: Number(p.precio), subtotal });
    }
    venta.precio_total = total;
    await venta.save({ transaction: t });
    await t.commit();
    res.status(201).json({ ok: true, venta: {
      id: venta.id, nombre_usuario: venta.nombre_usuario, fecha: venta.fecha, precio_total: total, items: detalle } });
  } catch (err) { await t.rollback(); throw err; }
};

const traerVentas = () => Venta.findAll({
  include: [{ model: Producto, as: 'productos' }], order: [['fecha', 'DESC']]
});

// GET /api/ventas  -> ventas con sus productos asociados
exports.listar = async (req, res) => {
  const ventas = await traerVentas();
  res.json({ ok: true, ventas });
};

// GET /api/ventas/excel
exports.excel = async (req, res) => {
  const ventas = await traerVentas();
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Ventas');
  ws.columns = [
    { header: 'ID', key: 'id', width: 8 }, { header: 'Usuario', key: 'usuario', width: 22 },
    { header: 'Fecha', key: 'fecha', width: 20 }, { header: 'Total', key: 'total', width: 14 },
    { header: 'Productos', key: 'productos', width: 60 }
  ];
  ws.getRow(1).font = { bold: true };
  ventas.forEach(v => ws.addRow({
    id: v.id, usuario: v.nombre_usuario, fecha: v.fecha, total: Number(v.precio_total),
    productos: v.productos.map(p => `${p.nombre} x${p.VentaProducto.cantidad}`).join(', ')
  }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=ventas.xlsx');
  await wb.xlsx.write(res);
  res.end();
};
