// Uso: npm run seed  -> crea el admin de prueba y productos de ejemplo
const bcrypt = require('bcrypt');
const { sequelize, Usuario, Producto } = require('./models');

const img = t => `https://placehold.co/400x300/0b6e8a/ffffff?text=${encodeURIComponent(t)}`;
const nombres = {
  Auriculares: ['Pulse X1', 'Aura Pro', 'Nimbus BT', 'Stage 7.1', 'Beat Lite', 'Orbit ANC', 'Echo Studio', 'Drift Sport'],
  Teclados: ['Forge 60%', 'Tactil TKL', 'Aero Slim', 'Mecha RGB', 'Quill Office', 'Titan Full', 'Nova Wireless', 'Pixel Mini']
};

(async () => {
  await sequelize.sync();
  await Usuario.findOrCreate({
    where: { email: 'admin@tp.com' },
    defaults: { nombre: 'Admin', password: await bcrypt.hash('admin123', 10), es_admin: true }
  });
  if ((await Producto.count()) === 0) {
    const filas = [];
    Object.entries(nombres).forEach(([categoria, lista]) => lista.forEach((n, i) =>
      filas.push({ nombre: n, categoria, precio: (categoria === 'Auriculares' ? 25000 : 38000) + i * 4500, imagen: img(n), activo: i !== 7 })));
    await Producto.bulkCreate(filas);
  }
  console.log('Seed listo. Admin: admin@tp.com / admin123');
  process.exit(0);
})();
