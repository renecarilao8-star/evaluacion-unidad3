require('dotenv').config();
const express = require('express');
const path = require('path');
const conectarDB = require('./config/db');

const usuariosRouter = require('./routes/usuarios');
const librosRouter = require('./routes/libros');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// --- Conexión a la base de datos ---
conectarDB();

// --- Rutas API ---
app.use('/api/usuarios', usuariosRouter);
app.use('/api/libros', librosRouter);

// --- Vista principal (tabla HTML) ---
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
