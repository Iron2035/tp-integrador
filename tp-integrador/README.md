# TP Integrador – Programación III (UTN FRA) · Autoservicio TechZone

Dos proyectos:
- `backend/`  → Node + Express + Sequelize (MySQL). Sirve la **API JSON** (`/api`) y el **back office EJS** (`/admin`) desde el MISMO servidor.
- `frontend/` → HTML + CSS + JS puro (autoservicio del cliente). Consume la API.

## Puesta en marcha
1. Crear la base en MySQL:  `CREATE DATABASE tp_autoservicio;`
2. `cd backend && cp .env.example .env` (completar usuario/clave de MySQL)
3. `npm install`
4. `npm run seed`  (crea admin `admin@tp.com / admin123` y productos de ejemplo)
5. `npm start`  → http://localhost:3000 (back office) y http://localhost:3000/api/productos
6. Abrir `frontend/index.html` con Live Server (VS Code) o `npx serve frontend`.

Cambiar nombres de alumnos en `backend/src/config/constants.js` y `frontend/js/config.js`.
