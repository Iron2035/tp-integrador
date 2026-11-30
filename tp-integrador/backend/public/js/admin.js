// Modal propio con <dialog>. Devuelve una Promise<boolean>.
function confirmar(mensaje) {
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    const p = document.createElement('p'); p.textContent = mensaje;
    const acc = document.createElement('div'); acc.className = 'acciones';
    const no = Object.assign(document.createElement('button'), { className: 'btn btn-sec', textContent: 'Cancelar' });
    const si = Object.assign(document.createElement('button'), { className: 'btn', textContent: 'Confirmar' });
    const cerrar = r => { d.close(); d.remove(); resolve(r); };
    no.onclick = () => cerrar(false); si.onclick = () => cerrar(true);
    d.addEventListener('cancel', e => e.preventDefault());
    acc.append(no, si); d.append(p, acc); document.body.appendChild(d); d.showModal();
  });
}

// Dashboard: eliminar (baja lógica) / activar
document.querySelectorAll('[data-accion]').forEach(btn => btn.addEventListener('click', async () => {
  const { accion, id, nombre } = btn.dataset;
  if (!await confirmar(`¿Seguro que querés ${accion} "${nombre}"?`)) return;
  const url = `/api/productos/${id}` + (accion === 'activar' ? '/activar' : '');
  const r = await fetch(url, { method: accion === 'activar' ? 'PATCH' : 'DELETE' });
  r.ok ? location.reload() : alert('No se pudo completar la acción');
}));

// Formulario de alta / modificación: se envía con fetch (para poder usar PUT y subir las imágenes)
const form = document.getElementById('form-producto');
if (form) {
  const ul = document.getElementById('errores');
  const mostrarErrores = lista => {
    ul.innerHTML = ''; lista.forEach(m => { const li = document.createElement('li'); li.textContent = m; ul.appendChild(li); });
    ul.hidden = false;
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.elements.imagenes.files.length > 5) return mostrarErrores(['Podés subir hasta 5 imágenes por vez.']);
    const id = form.dataset.id;
    const r = await fetch(id ? `/api/productos/${id}` : '/api/productos', {
      method: id ? 'PUT' : 'POST', body: new FormData(form)   // multipart -> lo procesa multer
    });
    const data = await r.json();
    if (data.ok) return (location.href = '/admin/dashboard');
    mostrarErrores(data.errores || []);
  });

  // Edición: quitar una imagen suelta del producto (DELETE /api/productos/:id/imagenes/:idImagen)
  form.querySelectorAll('[data-quitar-img]').forEach(btn => btn.addEventListener('click', async () => {
    if (!await confirmar('¿Quitar esta imagen del producto?')) return;
    const r = await fetch(`/api/productos/${btn.dataset.idProducto}/imagenes/${btn.dataset.quitarImg}`, { method: 'DELETE' });
    const data = await r.json();
    if (data.ok) return btn.closest('figure').remove();
    mostrarErrores(data.errores || ['No se pudo quitar la imagen']);
  }));
}
