const mongoose = require('mongoose');

const empleadoPasajeroSchema = new mongoose.Schema({
  codigo_empleado: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  nombre_completo: {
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
  cargo: {
    type: String,
    required: true,
    trim: true
  },
  ruta_habitual_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ruta',
    default: null
  },
  activo: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('EmpleadoPasajero', empleadoPasajeroSchema);
