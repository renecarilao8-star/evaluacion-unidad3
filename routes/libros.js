const express = require('express');
const router = express.Router();
const Libro = require('../models/Libro');

// --- POST: crear un libro asociado a un usuario ---
router.post('/', async (req, res) => {
  try {
    const nuevoLibro = new Libro(req.body); // req.body.usuario = id del usuario dueño
    const libroGuardado = await nuevoLibro.save();
    res.status(201).json({ mensaje: 'Libro creado correctamente', libro: libroGuardado });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ mensaje: 'Error de validación', errores });
    }
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'ISBN ya registrado', detalle: error.keyValue });
    }
    res.status(500).json({ mensaje: 'Error interno del servidor', error: error.message });
  }
});

// --- GET: listar todos los libros ---
router.get('/', async (req, res) => {
  try {
    const libros = await Libro.find().populate('usuario', 'nombre rut');
    res.status(200).json(libros);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al consultar libros', error: error.message });
  }
});

module.exports = router;
