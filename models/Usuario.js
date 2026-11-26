const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  cedula: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  correo: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  rol: {
    type: String,
    enum: ['ADMIN', 'CHOFER'],
    default: 'CHOFER'
  },
  placa_asignada: {
    type: String,
    default: null,
    uppercase: true,
    trim: true
  },
  reset_token: {
    type: String,
    default: null
  },
  reset_expira: {
    type: Date,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Usuario', usuarioSchema);
