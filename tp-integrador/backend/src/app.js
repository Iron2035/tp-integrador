require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const { sequelize } = require('./models');
const { EMPRESA, ALUMNOS } = require('./config/constants');
const { noEncontrado, manejarErrores } = require('./middlewares/errores');

const app = express();

app.use(cors());                                   // el frontend vive en otro origen (otro puerto)
app.use(express.json());                           // body JSON
app.use(express.urlencoded({ extended: true }));   // body de <form> HTML
app.use(session({ secret: process.env.SESSION_SECRET || 'dev', resave: false, saveUninitialized: false }));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.empresa = EMPRESA;
app.locals.alumnos = ALUMNOS;
app.use((req, res, next) => { res.locals.admin = req.session.admin || null; next(); });

app.use(express.static(path.join(__dirname, '../public'))); // css, js, img y /uploads

app.get('/', (req, res) => res.redirect('/admin/login'));
app.use('/admin', require('./routes/admin.routes'));  // devuelve HTML (EJS)
app.use('/api', require('./routes/api.routes'));      // devuelve JSON
app.use('/api', noEncontrado);
app.use(manejarErrores);

const PORT = process.env.PORT || 3000;
sequelize.sync()                                       // crea las tablas si no existen
  .then(() => app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`)))
  .catch(err => { console.error('No se pudo conectar a MySQL:', err.message); process.exit(1); });
