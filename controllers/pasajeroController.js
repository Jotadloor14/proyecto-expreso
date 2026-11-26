const EmpleadoPasajero = require('../models/EmpleadoPasajero');

// 1. Crear un pasajero individual (Modal del Admin o en ruta)
exports.crearPasajero = async (req, res) => {
  try {
    const { codigo_empleado, nombre_completo, cedula, cargo, ruta_habitual_id } = req.body;

    const existe = await EmpleadoPasajero.findOne({
      $or: [{ cedula }, { codigo_empleado }]
    });

    if (existe) {
      return res.status(400).json({
        ok: false,
        msg: 'Ya existe un empleado con esa cédula o código.'
      });
    }

    const nuevoPasajero = new EmpleadoPasajero({
      codigo_empleado,
      nombre_completo,
      cedula,
      cargo,
      ruta_habitual_id: ruta_habitual_id || null
    });

    await nuevoPasajero.save();

    res.status(201).json({
      ok: true,
      msg: 'Pasajero registrado exitosamente',
      pasajero: nuevoPasajero
    });
  } catch (error) {
    console.error('Error al crear pasajero:', error);
    res.status(500).json({ ok: false, msg: 'Error interno al registrar pasajero.' });
  }
};

// 2. Importación Masiva desde Excel (Recibe arreglo de empleados)
exports.importarPasajerosMasivo = async (req, res) => {
  try {
    const { pasajeros } = req.body; // Arreglo enviado desde el Excel en React

    if (!Array.isArray(pasajeros) || pasajeros.length === 0) {
      return res.status(400).json({ ok: false, msg: 'El archivo Excel no contiene registros válidos.' });
    }

    // insertMany con ordered: false inserta todos los nuevos y omite duplicados sin detenerse
    const resultado = await EmpleadoPasajero.insertMany(pasajeros, { ordered: false })
      .catch(err => {
        // Si hubo algunos duplicados, devuelve los que sí se insertaron
        return err.insertedDocs || [];
      });

    res.status(201).json({
      ok: true,
      msg: `Importación completada. Se procesaron ${resultado.length} registros nuevos.`
    });
  } catch (error) {
    console.error('Error en importación masiva:', error);
    res.status(500).json({ ok: false, msg: 'Error al procesar la carga masiva de Excel.' });
  }
};

// 3. Listar pasajeros (Todos o filtrados por ruta para el chofer)
exports.obtenerPasajeros = async (req, res) => {
  try {
    const { rutaId } = req.query;
    const filtro = { activo: true };

    if (rutaId) {
      filtro.ruta_habitual_id = rutaId;
    }

    const pasajeros = await EmpleadoPasajero.find(filtro)
      .populate('ruta_habitual_id', 'nombre_ruta')
      .sort({ nombre_completo: 1 });

    res.json({ ok: true, pasajeros });
  } catch (error) {
    console.error('Error al obtener pasajeros:', error);
    res.status(500).json({ ok: false, msg: 'Error al listar pasajeros.' });
  }
};
