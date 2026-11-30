// Uso: npm run seed  -> crea el admin de prueba y productos de ejemplo (cada uno con 1 a 3 imágenes)
const bcrypt = require('bcrypt');
const { sequelize, Usuario, Producto, ImagenProducto } = require('./models');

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
    for (const [categoria, lista] of Object.entries(nombres)) {
      for (const [i, n] of lista.entries()) {
        // Primero el producto...
        const producto = await Producto.create({
          nombre: n, categoria, precio: (categoria === 'Auriculares' ? 25000 : 38000) + i * 4500, activo: i !== 7
        });
        // ...y después sus imágenes (1, 2 o 3 según el producto, para poder probar la galería)
        const cantidad = (i % 3) + 1;
        for (let k = 0; k < cantidad; k++)
          await ImagenProducto.create({ id_producto: producto.id, ruta: img(cantidad === 1 ? n : `${n} (${k + 1})`), orden: k });
      }
    }
  }
  console.log('Seed listo. Admin: admin@tp.com / admin123');
  process.exit(0);
})();
