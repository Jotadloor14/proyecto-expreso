const mongoose = require('mongoose');

// Subdocumento embebido para cada pasajero en el bus
const asistenciaPasajeroSchema = new mongoose.Schema({
  codigo_empleado: {
    type: String,
    default: 'INVITADO'
  },
  nombre_completo: {
    type: String,
    required: true
  },
  cedula: {
    type: String,
    required: true
  },
  cargo: {
    type: String,
    default: 'Operario'
  },
  agregado_en_ruta: {
    type: Boolean,
    default: false
  },
  firma_base64: {
    type: String,
    default: null
  },
  hora_firma: {
    type: Date,
    default: null
  },
  ubicacion_gps: {
    latitud: { type: Number, default: null },
    longitud: { type: Number, default: null }
  }
}, { _id: false });

// Colección principal de Viajes
const viajeSchema = new mongoose.Schema({
  chofer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  ruta_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ruta',
    default: null
  },
  nombre_ruta_ejecutada: {
    type: String,
    required: true
  },
  fecha_viaje: {
    type: Date,
    default: Date.now
  },
  hora_inicio: {
    type: String,
    required: true
  },
  hora_fin: {
    type: String,
    default: null
  },
  estado: {
    type: String,
    enum: ['EN_CURSO', 'FINALIZADO'],
    default: 'EN_CURSO'
  },
  total_pasajeros: {
    type: Number,
    default: 0
  },
  asistencia_pasajeros: [asistenciaPasajeroSchema]
}, { timestamps: true });

module.exports = mongoose.model('Viaje', viajeSchema);
