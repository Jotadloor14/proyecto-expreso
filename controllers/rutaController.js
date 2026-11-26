const Ruta = require('../models/Ruta');

// 1. Crear una nueva ruta (Ej. "Ruta Camaronera Playas-Villamil")
exports.crearRuta = async (req, res) => {
  try {
    const { nombre_ruta, es_fija } = req.body;

    const rutaExiste = await Ruta.findOne({ nombre_ruta });
    if (rutaExiste) {
      return res.status(400).json({ ok: false, msg: 'Esa ruta ya está registrada.' });
    }

    const nuevaRuta = new Ruta({ nombre_ruta, es_fija });
    await nuevaRuta.save();

    res.status(201).json({ ok: true, msg: 'Ruta creada correctamente', ruta: nuevaRuta });
  } catch (error) {
    console.error('Error al crear ruta:', error);
    res.status(500).json({ ok: false, msg: 'Error interno al crear la ruta.' });
  }
};

// 2. Listar todas las rutas activas (Para el menú desplegable del chofer)
exports.obtenerRutas = async (req, res) => {
  try {
    const rutas = await Ruta.find({ activa: true }).sort({ nombre_ruta: 1 });
    res.json({ ok: true, rutas });
  } catch (error) {
    console.error('Error al obtener rutas:', error);
    res.status(500).json({ ok: false, msg: 'Error al consultar las rutas.' });
  }
};
