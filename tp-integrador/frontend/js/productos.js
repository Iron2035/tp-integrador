exigirNombre();
const $ = s => document.querySelector(s);
let categoria = CATEGORIAS[0], pagina = 1, cache = {};

function renderTabs() {
  $('#tabs').innerHTML = CATEGORIAS.map(c =>
    `<button class="tab ${c === categoria ? 'activa' : ''}" data-cat="${c}">${c}</button>`).join('');
}

async function cargar() {
  $('#grilla').innerHTML = '<p>Cargando…</p>';
  try {
    const r = await fetch(`${API_URL}/productos?categoria=${encodeURIComponent(categoria)}&pagina=${pagina}&limite=${POR_PAGINA}`);
    const d = await r.json();
    cache = {}; d.productos.forEach(p => (cache[p.id] = p));
    renderGrilla(d.productos); renderPaginacion(d.pagina, d.paginas);
  } catch (err) {
    console.error(err);
    $('#grilla').innerHTML = '<p class="error">No se pudo conectar con el servidor. Verificá que el backend esté encendido.</p>';
  }
}

function renderGrilla(ps) {
  if (!ps.length) { $('#grilla').innerHTML = '<p>No hay productos disponibles en esta categoría.</p>'; return; }
  $('#grilla').innerHTML = ps.map(p => `
    <article class="card">
      <img src="${urlImagen(portada(p))}" alt="${esc(p.nombre)}">
      <div class="card-body">
        <span class="badge">${esc(p.categoria)}</span>
        <h3>${esc(p.nombre)}</h3>
        <p class="precio">${formatoPrecio(p.precio)}</p>
        <a class="link" href="detalle.html?id=${p.id}">Ver detalle</a>
        <div class="cantidad">
          <button class="btn btn-sec" data-acc="quitar" data-id="${p.id}" aria-label="Quitar uno">−</button>
          <span id="q-${p.id}">${cantidadEnCarrito(p.id)}</span>
          <button class="btn" data-acc="agregar" data-id="${p.id}" aria-label="Agregar uno">+</button>
        </div>
      </div>
    </article>`).join('');
}

function renderPaginacion(actual, total) {
  if (total <= 1) { $('#paginacion').innerHTML = ''; return; }
  let h = `<button class="btn btn-sec" data-pag="${actual - 1}" ${actual === 1 ? 'disabled' : ''}>Anterior</button>`;
  for (let i = 1; i <= total; i++) h += `<button class="btn ${i === actual ? '' : 'btn-sec'}" data-pag="${i}">${i}</button>`;
  h += `<button class="btn btn-sec" data-pag="${actual + 1}" ${actual === total ? 'disabled' : ''}>Siguiente</button>`;
  $('#paginacion').innerHTML = h;
}

// Delegación de eventos: un solo listener por contenedor
$('#tabs').addEventListener('click', e => {
  if (!e.target.dataset.cat) return;
  categoria = e.target.dataset.cat; pagina = 1; renderTabs(); cargar();
});
$('#paginacion').addEventListener('click', e => {
  const p = Number(e.target.dataset.pag);
  if (!p || e.target.disabled) return;
  pagina = p; cargar(); window.scrollTo({ top: 0, behavior: 'smooth' });
});
$('#grilla').addEventListener('click', e => {
  const { acc, id } = e.target.dataset;
  if (!acc) return;
  const n = Number(id);
  acc === 'agregar' ? agregarAlCarrito(cache[n]) : quitarUnidad(n);
  document.getElementById(`q-${n}`).textContent = cantidadEnCarrito(n);
});

renderTabs(); cargar();
