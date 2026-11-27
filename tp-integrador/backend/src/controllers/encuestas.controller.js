const ExcelJS = require('exceljs');
const { Encuesta } = require('../models');

// POST /api/encuestas (multipart: comentario, email, recomienda, puntuacion, imagen)
exports.crear = async (req, res) => {
  const { comentario, email, recomienda, puntuacion } = req.body;
  const e = await Encuesta.create({
    comentario: comentario.trim(), email, recomienda: recomienda === 'true',
    puntuacion: Number(puntuacion), imagen: req.file ? `/uploads/${req.file.filename}` : null
  });
  res.status(201).json({ ok: true, encuesta: e });
};

// GET /api/encuestas/excel
exports.excel = async (req, res) => {
  const encuestas = await Encuesta.findAll({ order: [['fecha', 'DESC']] });
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Encuestas');
  ws.columns = [
    { header: 'ID', key: 'id', width: 8 }, { header: 'Fecha', key: 'fecha', width: 20 },
    { header: 'Email', key: 'email', width: 28 }, { header: 'Puntuación', key: 'puntuacion', width: 12 },
    { header: 'Recomienda', key: 'recomienda', width: 12 }, { header: 'Comentario', key: 'comentario', width: 60 },
    { header: 'Imagen', key: 'imagen', width: 30 }
  ];
  ws.getRow(1).font = { bold: true };
  encuestas.forEach(e => ws.addRow({ ...e.toJSON(), recomienda: e.recomienda ? 'Sí' : 'No' }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=encuestas.xlsx');
  await wb.xlsx.write(res);
  res.end();
};
