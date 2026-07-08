const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Usuario = require('../models/Usuario');

// --- POST: crear un nuevo usuario ---
router.post('/', async (req, res) => {
  try {
    const nuevoUsuario = new Usuario(req.body);
    const usuarioGuardado = await nuevoUsuario.save();
    res.status(201).json({
      mensaje: 'Usuario creado correctamente',
      usuario: usuarioGuardado
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ mensaje: 'Error de validación', errores });
    }
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'RUT o correo ya registrado', detalle: error.keyValue });
    }
    res.status(500).json({ mensaje: 'Error interno del servidor', error: error.message });
  }
});

// --- GET: consultar usuarios junto con sus vehículos (entidad relacionada) usando $lookup ---
router.get('/', async (req, res) => {
  try {
    const usuarios = await Usuario.aggregate([
      {
        $lookup: {
          from: 'libros', // nombre de la colección en MongoDB (plural, minúscula)
          localField: '_id',
          foreignField: 'usuario',
          as: 'libros'
        }
      },
      {
        $project: {
          contrasena: 0 // nunca exponer la contraseña, ni siquiera hasheada
        }
      },
      { $sort: { fechaRegistro: -1 } }
    ]);

    res.status(200).json(usuarios);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al consultar usuarios', error: error.message });
  }
});

// --- GET: consultar un usuario por id junto con sus vehículos ---
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ mensaje: 'ID de usuario inválido' });
    }

    const resultado = await Usuario.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
      {
        $lookup: {
          from: 'libros',
          localField: '_id',
          foreignField: 'usuario',
          as: 'libros'
        }
      },
      { $project: { contrasena: 0 } }
    ]);

    if (!resultado.length) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    res.status(200).json(resultado[0]);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al consultar usuario', error: error.message });
  }
});

module.exports = router;
