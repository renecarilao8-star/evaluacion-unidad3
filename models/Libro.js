const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Clase Libro
 * Representa un libro asociado a un usuario. Mantiene una relación 1:N con
 * Usuario: un usuario puede tener cero o muchos libros, y cada libro
 * pertenece a un único usuario.
 */
const LibroSchema = new Schema({
  titulo: {
    type: String,
    required: [true, 'El título es obligatorio'],
    trim: true
  },
  autor: {
    type: String,
    required: [true, 'El autor es obligatorio'],
    trim: true
  },
  editorial: {
    type: String,
    trim: true,
    default: ''
  },
  isbn: {
    type: String,
    required: [true, 'El ISBN es obligatorio'],
    unique: true,
    trim: true,
    // Acepta ISBN-10 o ISBN-13, con o sin guiones
    match: [/^(?:\d{9}[\dXx]|\d{13}|(?:\d[- ]?){9}[\dXx]|(?:\d[- ]?){13})$/, 'El ISBN no tiene un formato válido']
  },
  genero: {
    type: String,
    trim: true,
    default: ''
  },
  paginas: {
    type: Number,
    min: [1, 'El número de páginas debe ser mayor a 0']
  },
  fechaPublicacion: {
    type: Date,
    validate: {
      validator: (valor) => !valor || valor <= new Date(),
      message: 'La fecha de publicación no puede ser posterior a la fecha actual'
    }
  },
  idioma: {
    type: String,
    trim: true,
    default: ''
  },
  estado: {
    type: String,
    enum: {
      values: ['disponible', 'prestado', 'perdido', 'en_reparacion'],
      message: 'Estado inválido. Valores permitidos: disponible, prestado, perdido, en_reparacion'
    },
    default: 'disponible'
  },
  // --- Relación con Usuario (1:N — cada libro pertenece a un único usuario) ---
  usuario: {
    type: Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El libro debe estar asociado a un usuario']
  }
});

module.exports = mongoose.model('Libro', LibroSchema);
