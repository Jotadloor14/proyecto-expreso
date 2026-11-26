const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. REGISTRAR UN NUEVO CHOFER / ADMIN
exports.registrarUsuario = async (req, res) => {
    try {
        const { nombre, cedula, correo, password, rol, placa_asignada } = req.body;

        // Verificar si el correo o la cédula ya existen en MongoDB Atlas
        const usuarioExiste = await Usuario.findOne({ 
            $or: [{ correo }, { cedula }] 
        });

        if (usuarioExiste) {
            return res.status(400).json({ 
                ok: false, 
                msg: 'El correo o número de cédula ya se encuentra registrado.' 
            });
        }

        // Crear la instancia del usuario
        const nuevoUsuario = new Usuario({ 
            nombre, 
            cedula, 
            correo, 
            password, 
            rol, 
            placa_asignada 
        });

        // ENCRIPTACIÓN DE CONTRASEÑA (Bcrypt)
        const salt = await bcrypt.genSalt(10);
        nuevoUsuario.password = await bcrypt.hash(password, salt);

        // Guardar en la nube
        await nuevoUsuario.save();

        res.status(201).json({
            ok: true,
            msg: 'Usuario creado exitosamente con contraseña segura.',
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                cedula: nuevoUsuario.cedula,
                correo: nuevoUsuario.correo,
                rol: nuevoUsuario.rol,
                placa_asignada: nuevoUsuario.placa_asignada
            }
        });

    } catch (error) {
        console.error('Error en registrarUsuario:', error);
        res.status(500).json({ ok: false, msg: 'Error interno al registrar usuario.' });
    }
};

// 2. INICIAR SESIÓN (LOGIN)
exports.loginUsuario = async (req, res) => {
    try {
        const { correo, password } = req.body;

        // Buscar el usuario por correo
        const usuarioDB = await Usuario.findOne({ correo });
        if (!usuarioDB) {
            return res.status(400).json({ ok: false, msg: 'Credenciales incorrectas (Correo no válido).' });
        }

        // Comparar la contraseña ingresada con el hash encriptado
        const passwordValido = await bcrypt.compare(password, usuarioDB.password);
        if (!passwordValido) {
            return res.status(400).json({ ok: false, msg: 'Credenciales incorrectas (Contraseña no válida).' });
        }

        // GENERAR EL TOKEN JWT
        const token = jwt.sign(
            { id: usuarioDB._id, rol: usuarioDB.rol },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        // Responder con los datos completos para el celular del chofer o panel admin
        res.status(200).json({
            ok: true,
            msg: 'Login exitoso',
            usuario: {
                id: usuarioDB._id,
                nombre: usuarioDB.nombre,
                cedula: usuarioDB.cedula,
                rol: usuarioDB.rol,
                placa_asignada: usuarioDB.placa_asignada
            },
            token
        });

    } catch (error) {
        console.error('Error en loginUsuario:', error);
        res.status(500).json({ ok: false, msg: 'Error interno en el inicio de sesión.' });
    }
};

// 3. LISTAR TODOS LOS CHOFERES (Para la tabla del Panel Admin)
exports.obtenerChoferes = async (req, res) => {
    try {
        const choferes = await Usuario.find({ rol: 'CHOFER' })
            .select('-password -reset_token -reset_expira') // Ocultar datos sensibles
            .sort({ createdAt: -1 });

        res.json({ ok: true, choferes });
    } catch (error) {
        console.error('Error al obtener choferes:', error);
        res.status(500).json({ ok: false, msg: 'Error al listar los choferes.' });
    }
};
