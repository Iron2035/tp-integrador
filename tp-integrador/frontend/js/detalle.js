exigirNombre();
const id = new URLSearchParams(location.search).get('id'); // /detalle.html?id=3
const cont = document.getElementById('detalle');

(async () => {
  try {
    const r = await fetch(`${API_URL}/productos/${encodeURIComponent(id)}`);
    const d = await r.json();
    if (!d.ok || !d.producto.activo) {
      cont.innerHTML = '<p class="error">Ese producto no está disponible.</p><a class="btn" href="productos.html">Volver a productos</a>';
      return;
    }
    const p = d.producto;
    const fotos = (p.imagenes.length ? p.imagenes.map(i => i.ruta) : [SIN_IMAGEN]).map(urlImagen);

    cont.innerHTML = `<div class="detalle">
      <div class="galeria">
        <img id="principal" src="${fotos[0]}" alt="${esc(p.nombre)}">
        ${fotos.length > 1 ? `<div class="miniaturas">${fotos.map((u, i) =>
          `<button type="button" class="miniatura ${i === 0 ? 'activa' : ''}" data-src="${u}" aria-label="Ver imagen ${i + 1}"><img src="${u}" alt=""></button>`
        ).join('')}</div>` : ''}
      </div>
      <div><span class="badge">${esc(p.categoria)}</span><h1>${esc(p.nombre)}</h1>
        <p class="precio">${formatoPrecio(p.precio)}</p>
        <div class="acciones" style="justify-content:flex-start">
          <button class="btn" id="agregar">Agregar al carrito</button>
          <a class="btn btn-sec" href="productos.html">Volver</a></div></div></div>`;

    // Galería: al tocar una miniatura se cambia la imagen grande
    const miniaturas = cont.querySelector('.miniaturas');
    if (miniaturas) miniaturas.addEventListener('click', e => {
      const b = e.target.closest('.miniatura');
      if (!b) return;
      document.getElementById('principal').src = b.dataset.src;
      miniaturas.querySelectorAll('.miniatura').forEach(m => m.classList.toggle('activa', m === b));
    });

    document.getElementById('agregar').addEventListener('click', () => {
      agregarAlCarrito(p);
      modal('Producto agregado al carrito.', { confirmar: false });
    });
  } catch { cont.innerHTML = '<p class="error">No se pudo conectar con el servidor.</p>'; }
})();
