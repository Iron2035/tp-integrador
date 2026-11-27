exigirNombre();
const form = document.getElementById('form-encuesta');
const rango = form.puntuacion, valor = document.getElementById('valor');
rango.addEventListener('input', () => (valor.textContent = rango.value));

const setErr = (campo, msg) => { form.querySelector(`[data-err="${campo}"]`).textContent = msg || ''; };

function validar() {
  let ok = true;
  const comentario = form.comentario.value.trim();
  setErr('comentario', comentario.length < 10 ? 'Escribí al menos 10 caracteres.' : '');
  setErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value) ? '' : 'Ingresá un email válido.');
  const f = form.imagen.files[0];
  setErr('imagen', f && (!f.type.startsWith('image/') || f.size > 3 * 1024 * 1024) ? 'Debe ser una imagen de hasta 3 MB.' : '');
  form.querySelectorAll('.msg-error').forEach(s => { if (s.textContent) ok = false; });
  return ok;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validar()) return;
  const datos = new FormData();
  datos.append('comentario', form.comentario.value.trim());
  datos.append('email', form.email.value);
  datos.append('recomienda', form.recomienda.checked);   // "true" / "false"
  datos.append('puntuacion', form.puntuacion.value);
  if (form.imagen.files[0]) datos.append('imagen', form.imagen.files[0]);
  try {
    const r = await fetch(`${API_URL}/encuestas`, { method: 'POST', body: datos });
    const d = await r.json();
    if (!d.ok) return modal(d.errores.join('\n'), { confirmar: false });
    await modal('¡Gracias por tu opinión!', { confirmar: false });
    reiniciarSistema();
  } catch { modal('No se pudo conectar con el servidor.', { confirmar: false }); }
});

document.getElementById('omitir').addEventListener('click', reiniciarSistema);
