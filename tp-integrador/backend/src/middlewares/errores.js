// Envuelve controladores async para que cualquier error llegue al manejador global
exports.wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.noEncontrado = (req, res) =>
  res.status(404).json({ ok: false, errores: ['Ruta de la API no encontrada'] });

exports.manejarErrores = (err, req, res, next) => {
  const esCliente = err.name === 'MulterError' || err.status === 400;
  if (!esCliente) console.error(err);
  res.status(esCliente ? 400 : 500).json({ ok: false, errores: [esCliente ? err.message : 'Error interno del servidor'] });
};
