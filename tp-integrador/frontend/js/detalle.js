exigirNombre();
const id = new URLSearchParams(location.search).get('id'); // /detalle.html?id=3
const cont = document.getElementById('detalle');

(async () => {
  try {
    const r = await fetch(`${API_URL}/productos/${encodeURIComponent(id)}`);
    const d = await r.json();
    if (!d.ok || !d.producto.activo) { cont.innerHTML = '<p class="error">Ese producto no está disponible.</p><a class="btn" href="productos.html">Volver a productos</a>'; return; }
    const p = d.producto;
    cont.innerHTML = `<div class="detalle">
      <img src="${urlImagen(p.imagen)}" alt="${esc(p.nombre)}">
      <div><span class="badge">${esc(p.categoria)}</span><h1>${esc(p.nombre)}</h1>
        <p class="precio">${formatoPrecio(p.precio)}</p>
        <div class="acciones" style="justify-content:flex-start">
          <button class="btn" id="agregar">Agregar al carrito</button>
          <a class="btn btn-sec" href="productos.html">Volver</a></div></div></div>`;
    document.getElementById('agregar').addEventListener('click', () => { agregarAlCarrito(p); modal('Producto agregado al carrito.', { confirmar: false }); });
  } catch { cont.innerHTML = '<p class="error">No se pudo conectar con el servidor.</p>'; }
})();
