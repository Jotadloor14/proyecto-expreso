const Viaje = require('../models/Viaje');

// 1. Iniciar un nuevo viaje desde el celular del chofer
exports.iniciarViaje = async (req, res) => {
  try {
    const { chofer_id, ruta_id, nombre_ruta_ejecutada, hora_inicio, asistencia_pasajeros } = req.body;

    if (!asistencia_pasajeros || asistencia_pasajeros.length === 0) {
      return res.status(400).json({
        ok: false,
        msg: 'No se puede iniciar un viaje sin pasajeros en la lista.'
      });
    }

    const nuevoViaje = new Viaje({
      chofer_id,
      ruta_id: ruta_id || null,
      nombre_ruta_ejecutada,
      hora_inicio,
      total_pasajeros: asistencia_pasajeros.length,
      asistencia_pasajeros
    });

    await nuevoViaje.save();

    res.status(201).json({
      ok: true,
      msg: 'Viaje iniciado correctamente',
      viaje: nuevoViaje
    });
  } catch (error) {
    console.error('Error al iniciar viaje:', error);
    res.status(500).json({ ok: false, msg: 'Error interno al iniciar el viaje' });
  }
};

// 2. Guardar firma digital táctil de un pasajero en ruta
exports.registrarFirmaPasajero = async (req, res) => {
  try {
    const { viajeId } = req.params;
    const { cedula, firma_base64, latitud, longitud } = req.body;

    const viaje = await Viaje.findById(viajeId);
    if (!viaje) {
      return res.status(404).json({ ok: false, msg: 'Viaje no encontrado' });
    }

    const pasajero = viaje.asistencia_pasajeros.find(p => p.cedula === cedula);
    if (!pasajero) {
      return res.status(404).json({ ok: false, msg: 'Pasajero no encontrado en este viaje' });
    }

    pasajero.firma_base64 = firma_base64;
    pasajero.hora_firma = new Date();
    pasajero.ubicacion_gps = { latitud: latitud || null, longitud: longitud || null };

    await viaje.save();

    res.json({ ok: true, msg: 'Firma digital registrada con éxito' });
  } catch (error) {
    console.error('Error al registrar firma:', error);
    res.status(500).json({ ok: false, msg: 'Error al guardar la firma' });
  }
};

// 3. Terminar ruta y actualizar lista final (por si eliminaron ausentes o agregaron nuevos)
exports.terminarViaje = async (req, res) => {
  try {
    const { viajeId } = req.params;
    const { hora_fin, asistencia_pasajeros } = req.body;

    const viajeActualizado = await Viaje.findByIdAndUpdate(
      viajeId,
      {
        hora_fin,
        estado: 'FINALIZADO',
        asistencia_pasajeros,
        total_pasajeros: asistencia_pasajeros.length
      },
      { new: true }
    );

    if (!viajeActualizado) {
      return res.status(404).json({ ok: false, msg: 'Viaje no encontrado' });
    }

    res.json({ ok: true, msg: 'Ruta finalizada y guardada', viaje: viajeActualizado });
  } catch (error) {
    console.error('Error al terminar viaje:', error);
    res.status(500).json({ ok: false, msg: 'Error al finalizar el viaje' });
  }
};

// 4. Obtener historial de viajes (Para el Panel del Administrador)
exports.obtenerHistorialViajes = async (req, res) => {
  try {
    const viajes = await Viaje.find()
      .populate('chofer_id', 'nombre cedula placa_asignada')
      .sort({ createdAt: -1 });

    res.json({ ok: true, viajes });
  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({ ok: false, msg: 'Error al consultar historial' });
  }
};
