sessionStorage.clear(); // pantalla de inicio = sistema reiniciado
document.getElementById('form-nombre').addEventListener('submit', e => {
  e.preventDefault();
  const nombre = document.getElementById('nombre').value.trim();
  const err = document.getElementById('err');
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{2,40}$/.test(nombre)) {
    err.textContent = 'Ingresá solo tu nombre (letras, entre 2 y 40 caracteres).'; return;
  }
  sessionStorage.setItem('nombre', nombre);
  location.href = 'productos.html';
});
