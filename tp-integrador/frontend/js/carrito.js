exigirNombre();
const lista = document.getElementById('lista');

function render() {
  const c = getCarrito();
  const resumen = document.getElementById('resumen');
  if (!c.length) {
    lista.innerHTML = '<p>Tu carrito está vacío.</p><a class="btn" href="productos.html">Ver productos</a>';
    resumen.hidden = true; return;
  }
  resumen.hidden = false;
  lista.innerHTML = c.map(i => `
    <div class="item">
      <img src="${urlImagen(i.imagen)}" alt="${esc(i.nombre)}">
      <div><h3>${esc(i.nombre)}</h3><p>${formatoPrecio(i.precio)} c/u</p></div>
      <div class="cantidad">
        <button class="btn btn-sec" data-acc="quitar" data-id="${i.id}" aria-label="Quitar uno">−</button>
        <span>${i.cantidad}</span>
        <button class="btn" data-acc="agregar" data-id="${i.id}" aria-label="Agregar uno">+</button>
      </div>
      <strong>${formatoPrecio(i.precio * i.cantidad)}</strong>
      <button class="btn btn-peligro" data-acc="eliminar" data-id="${i.id}">Eliminar</button>
    </div>`).join('');
  document.getElementById('total').textContent = formatoPrecio(totalCarrito());
}

lista.addEventListener('click', e => {
  const { acc, id } = e.target.dataset;
  if (!acc) return;
  const n = Number(id);
  if (acc === 'agregar') agregarAlCarrito(getCarrito().find(i => i.id === n));
  if (acc === 'quitar') quitarUnidad(n);
  if (acc === 'eliminar') eliminarDelCarrito(n);
  render();
});

document.getElementById('confirmar').addEventListener('click', async () => {
  if (!await modal(`¿Confirmás la compra por ${formatoPrecio(totalCarrito())}?`, { textoOk: 'Confirmar compra' })) return;
  try {
    const r = await fetch(`${API_URL}/ventas`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre_usuario: getNombre(), items: getCarrito().map(i => ({ id_producto: i.id, cantidad: i.cantidad })) })
    });
    const d = await r.json();
    if (!d.ok) return modal(d.errores.join('\n'), { confirmar: false });
    sessionStorage.setItem('ticket', JSON.stringify(d.venta));
    setCarrito([]);
    location.href = 'ticket.html';
  } catch { modal('No se pudo conectar con el servidor.', { confirmar: false }); }
});

render();
