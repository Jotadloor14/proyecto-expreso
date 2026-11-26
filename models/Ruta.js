const mongoose = require('mongoose');

const rutaSchema = new mongoose.Schema({
  nombre_ruta: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  es_fija: {
    type: Boolean,
    default: true
  },
  activa: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Ruta', rutaSchema);
