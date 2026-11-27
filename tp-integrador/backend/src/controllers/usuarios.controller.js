const bcrypt = require('bcrypt');
const { Usuario } = require('../models');

// POST /api/usuarios -> crea un administrador
// Regla: si ya existe algún admin, solo otro admin logueado puede crear más.
exports.crearAdmin = async (req, res) => {
  const hayAdmins = await Usuario.count({ where: { es_admin: true } });
  if (hayAdmins > 0 && !req.session.admin)
    return res.status(403).json({ ok: false, errores: ['Solo un administrador puede crear otro administrador'] });

  const { nombre, email, password } = req.body;
  if (await Usuario.findOne({ where: { email } }))
    return res.status(400).json({ ok: false, errores: ['Ya existe un usuario con ese email'] });

  const hash = await bcrypt.hash(password, 10); // 10 = "salt rounds": costo del cifrado
  const u = await Usuario.create({ nombre: nombre.trim(), email, password: hash, es_admin: true });
  res.status(201).json({ ok: true, usuario: { id: u.id, nombre: u.nombre, email: u.email } });
};
