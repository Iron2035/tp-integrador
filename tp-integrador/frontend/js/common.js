/* ===== Tema claro/oscuro (se aplica ya mismo, antes de pintar, y se recuerda en localStorage) ===== */
const aplicarTema = t => document.documentElement.setAttribute('data-tema', t);
aplicarTema(localStorage.getItem('tema') || 'claro');
function alternarTema() {
  const nuevo = document.documentElement.getAttribute('data-tema') === 'claro' ? 'oscuro' : 'claro';
  localStorage.setItem('tema', nuevo); aplicarTema(nuevo); textoBotonTema();
}
function textoBotonTema() {
  const b = document.getElementById('btn-tema');
  if (b) b.textContent = document.documentElement.getAttribute('data-tema') === 'claro' ? 'Tema oscuro' : 'Tema claro';
}

/* ===== Sesión de compra: sessionStorage, así el sistema "se reinicia" al cerrar o salir ===== */
const getNombre = () => sessionStorage.getItem('nombre');
const exigirNombre = () => { if (!getNombre()) location.href = 'index.html'; };
const reiniciarSistema = () => { sessionStorage.clear(); location.href = 'index.html'; };

/* ===== Carrito ===== */
const getCarrito = () => JSON.parse(sessionStorage.getItem('carrito') || '[]');
const setCarrito = c => { sessionStorage.setItem('carrito', JSON.stringify(c)); actualizarContador(); };
function agregarAlCarrito(p) {
  const c = getCarrito(), it = c.find(i => i.id === p.id);
  if (it) it.cantidad++; else c.push({ id: p.id, nombre: p.nombre, precio: Number(p.precio), imagen: portada(p), cantidad: 1 });
  setCarrito(c);
}
function quitarUnidad(id) {
  const c = getCarrito(), it = c.find(i => i.id === id);
  if (!it) return;
  it.cantidad--; setCarrito(c.filter(i => i.cantidad > 0));
}
const eliminarDelCarrito = id => setCarrito(getCarrito().filter(i => i.id !== id));
const totalCarrito = () => getCarrito().reduce((s, i) => s + i.precio * i.cantidad, 0);
const cantidadEnCarrito = id => (getCarrito().find(i => i.id === id) || { cantidad: 0 }).cantidad;
function actualizarContador() {
  const el = document.getElementById('contador');
  if (el) el.textContent = getCarrito().reduce((s, i) => s + i.cantidad, 0);
}

/* ===== Helpers ===== */
const SIN_IMAGEN = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%25' height='100%25' fill='%23d5dde5'/></svg>";
const urlImagen = img => (/^(https?:|data:)/.test(img) ? img : BASE_URL + img);
// Portada = primera imagen del producto (en el carrito el item guarda directamente "imagen")
const portada = p => (p.imagenes && p.imagenes.length ? p.imagenes[0].ruta : (p.imagen || SIN_IMAGEN));
const formatoPrecio = n => '$ ' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ===== Modal con <dialog>. modal(msg) -> Promise<boolean>; con {confirmar:false} solo informa ===== */
function modal(mensaje, { confirmar = true, textoOk = 'Aceptar' } = {}) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.innerHTML = `<p class="modal-msg"></p><div class="acciones">${confirmar ? '<button class="btn btn-sec" data-r="0">Cancelar</button>' : ''}<button class="btn" data-r="1">${textoOk}</button></div>`;
    d.querySelector('.modal-msg').textContent = mensaje;
    d.addEventListener('cancel', e => e.preventDefault());
    d.addEventListener('click', e => {
      const r = e.target.dataset && e.target.dataset.r;
      if (r === undefined) return;
      d.close(); d.remove(); resolve(r === '1');
    });
    document.body.appendChild(d); d.showModal();
  });
}

/* ===== Header común a TODAS las pantallas: logo, nombre app, alumnos, navegación ===== */
function renderHeader() {
  const h = document.getElementById('app-header');
  if (!h) return;
  const conNombre = !!getNombre();
  h.innerHTML = `
    <div class="marca">
      <img class="logo" src="img/favicon.svg" alt="Logo ${EMPRESA}">
      <div><strong>${EMPRESA}</strong><small>${ALUMNOS}</small></div>
    </div>
    <nav>
      ${conNombre ? `<a href="productos.html">Productos</a>
        <a href="carrito.html">Carrito (<span id="contador">0</span>)</a>
        <a href="#" id="btn-salir">Salir</a>` : ''}
      <a href="${ADMIN_LOGIN_URL}">Administración</a>
      <button id="btn-tema" class="btn btn-sec" type="button"></button>
    </nav>`;
  document.getElementById('btn-tema').addEventListener('click', alternarTema);
  const salir = document.getElementById('btn-salir');
  if (salir) salir.addEventListener('click', async e => {
    e.preventDefault();
    if (await modal('¿Querés salir? Se perderá tu carrito.')) reiniciarSistema();
  });
  textoBotonTema(); actualizarContador();
}
document.addEventListener('DOMContentLoaded', renderHeader);
