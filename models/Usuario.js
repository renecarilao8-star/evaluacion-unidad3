const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Schema } = mongoose;

// --- Validador de RUT chileno (con dígito verificador, algoritmo módulo 11) ---
function validarRut(rutCompleto) {
  if (!rutCompleto) return false;
  const limpio = rutCompleto.replace(/\./g, '').replace('-', '').toUpperCase().trim();
  if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);

  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += multiplo * parseInt(cuerpo.charAt(i), 10);
    multiplo = multiplo < 7 ? multiplo + 1 : 2;
  }

  const resto = 11 - (suma % 11);
  const dvEsperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);

  return dvEsperado === dv;
}

// --- Sub-esquema de dirección (obligatorio) ---
const DireccionSchema = new Schema(
  {
    comuna: { type: String, required: [true, 'La comuna es obligatoria'], trim: true },
    calle: { type: String, required: [true, 'La calle es obligatoria'], trim: true },
    numero: { type: String, required: [true, 'El número es obligatorio'], trim: true },
    departamentoOficina: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

// --- Esquema principal de Usuario ---
const UsuarioSchema = new Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre completo es obligatorio'],
    trim: true
  },
  rut: {
    type: String,
    required: [true, 'El RUT es obligatorio'],
    unique: true,
    trim: true,
    validate: {
      validator: validarRut,
      message: (props) => `${props.value} no es un RUT chileno válido`
    }
  },
  correo: {
    type: String,
    required: [true, 'El correo es obligatorio'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'El correo no tiene un formato válido']
  },
  telefono: {
    type: String,
    trim: true,
    default: ''
  },
  fechaNacimiento: {
    type: Date,
    validate: {
      validator: (valor) => !valor || valor < new Date(),
      message: 'La fecha de nacimiento debe ser una fecha válida y anterior a la fecha actual'
    }
  },
  nacionalidad: {
    type: String,
    required: [true, 'La nacionalidad es obligatoria'],
    uppercase: true,
    trim: true,
    match: [/^[A-Z]{2}$/, 'La nacionalidad debe ser un código ISO-3166 Alpha-2 (ej: CL, AR, PE)']
  },
  genero: {
    type: String,
    enum: { values: ['M', 'F', 'O'], message: 'Género inválido. Valores permitidos: M, F, O' }
  },
  direccion: {
    type: DireccionSchema,
    required: [true, 'La dirección es obligatoria']
  },
  contrasena: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [8, 'La contraseña debe tener al menos 8 caracteres']
  },
  fechaRegistro: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  activo: {
    type: Boolean,
    default: true
  }
});

// --- Hashear la contraseña con bcrypt antes de guardar ---
UsuarioSchema.pre('save', async function (next) {
  if (!this.isModified('contrasena')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.contrasena = await bcrypt.hash(this.contrasena, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// --- Nunca devolver la contraseña en las respuestas JSON ---
UsuarioSchema.methods.toJSON = function () {
  const usuario = this.toObject();
  delete usuario.contrasena;
  return usuario;
};

module.exports = mongoose.model('Usuario', UsuarioSchema);
