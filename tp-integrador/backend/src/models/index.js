const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Usuario = sequelize.define('Usuario', {
  nombre:   { type: DataTypes.STRING(80), allowNull: false },
  email:    { type: DataTypes.STRING(120), allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },          // hash bcrypt, nunca texto plano
  es_admin: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'usuarios', timestamps: false });

const Producto = sequelize.define('Producto', {
  nombre:    { type: DataTypes.STRING(120), allowNull: false },
  categoria: { type: DataTypes.STRING(40), allowNull: false },
  precio:    { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  activo:    { type: DataTypes.BOOLEAN, defaultValue: true }        // baja lógica
}, { tableName: 'productos', timestamps: false });

const Venta = sequelize.define('Venta', {
  nombre_usuario: { type: DataTypes.STRING(80), allowNull: false },
  fecha:          { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  precio_total:   { type: DataTypes.DECIMAL(12, 2), allowNull: false }
}, { tableName: 'ventas', timestamps: false });

// Tabla intermedia de la relación muchos a muchos
const VentaProducto = sequelize.define('VentaProducto', {
  cantidad:        { type: DataTypes.INTEGER, allowNull: false },
  precio_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false } // precio al momento de la compra
}, { tableName: 'ventas_productos', timestamps: false });

Venta.belongsToMany(Producto, { through: VentaProducto, foreignKey: 'id_venta', otherKey: 'id_producto', as: 'productos' });
Producto.belongsToMany(Venta, { through: VentaProducto, foreignKey: 'id_producto', otherKey: 'id_venta', as: 'ventas' });

// --- Extras de final ---
const Encuesta = sequelize.define('Encuesta', {
  comentario: { type: DataTypes.TEXT, allowNull: false },
  email:      { type: DataTypes.STRING(120), allowNull: false },
  recomienda: { type: DataTypes.BOOLEAN, defaultValue: false },
  puntuacion: { type: DataTypes.INTEGER, allowNull: false },
  imagen:     { type: DataTypes.STRING, allowNull: true },
  fecha:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'encuestas', timestamps: false });

const LogSesion = sequelize.define('LogSesion', {
  id_usuario: { type: DataTypes.INTEGER, allowNull: false },
  email:      { type: DataTypes.STRING(120), allowNull: false },
  fecha:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'logs_sesion', timestamps: false });

// --- Imágenes múltiples por producto (relación 1 a N) ---
const ImagenProducto = sequelize.define('ImagenProducto', {
  ruta:  { type: DataTypes.STRING, allowNull: false },   // '/uploads/x.jpg' o una URL
  orden: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'imagenes_producto', timestamps: false });

Producto.hasMany(ImagenProducto, { foreignKey: 'id_producto', as: 'imagenes', onDelete: 'CASCADE' });
ImagenProducto.belongsTo(Producto, { foreignKey: 'id_producto' });

module.exports = { sequelize, Usuario, Producto, ImagenProducto, Venta, VentaProducto, Encuesta, LogSesion };