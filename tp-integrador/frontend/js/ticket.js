exigirNombre();
const t = JSON.parse(sessionStorage.getItem('ticket') || 'null');
if (!t) location.href = 'productos.html';
const fecha = new Date(t.fecha).toLocaleString('es-AR');

document.getElementById('ticket').innerHTML = `
  <h2>${EMPRESA}</h2>
  <div class="fila"><span>Ticket N° ${t.id}</span><span>${fecha}</span></div>
  <div>Cliente: ${esc(t.nombre_usuario)}</div><hr>
  ${t.items.map(i => `<div class="fila"><span>${i.cantidad} x ${esc(i.nombre)}</span><span>${formatoPrecio(i.subtotal)}</span></div>`).join('')}
  <hr><div class="fila total"><span>TOTAL</span><span>${formatoPrecio(t.precio_total)}</span></div>`;

document.getElementById('pdf').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: [80, 60 + t.items.length * 8] });
  let y = 10;
  doc.setFontSize(14); doc.text(EMPRESA, 40, y, { align: 'center' });
  doc.setFontSize(9); y += 7; doc.text(`Ticket N° ${t.id}`, 5, y); doc.text(fecha, 75, y, { align: 'right' });
  y += 5; doc.text(`Cliente: ${t.nombre_usuario}`, 5, y); y += 4; doc.line(5, y, 75, y); y += 5;
  t.items.forEach(i => { doc.text(`${i.cantidad} x ${i.nombre}`, 5, y); doc.text(formatoPrecio(i.subtotal), 75, y, { align: 'right' }); y += 6; });
  doc.line(5, y, 75, y); y += 6; doc.setFontSize(11);
  doc.text('TOTAL', 5, y); doc.text(formatoPrecio(t.precio_total), 75, y, { align: 'right' });
  doc.save(`ticket-${t.id}.pdf`);
});

// "Salir" -> pasa a la encuesta (la encuesta reinicia el sistema al terminar u omitirla)
document.getElementById('salir').addEventListener('click', () => { location.href = 'encuesta.html'; });
