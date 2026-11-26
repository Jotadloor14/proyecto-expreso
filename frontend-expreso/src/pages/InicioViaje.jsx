import React, { useState } from 'react';
import api from '../api';

const InicioViaje = ({ usuario, onViajeIniciado }) => {
    const [ruta, setRuta] = useState('');
    const [placa, setPlaca] = useState('');
    const [tipoRuta, setTipoRuta] = useState('ENTRADA');
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    // Listado de rutas fijas basado en tus requerimientos
    const rutasDisponibles = [
        "Manta - Posorja",
        "Guayaquil - Camaronera",
        "Durán - Camaronera",
        "Ruta Norte - Planta"
    ];

    const handleIniciar = async (e) => {
        e.preventDefault();
        if (!ruta || !placa) {
            setError('Por favor, complete todos los campos.');
            return;
        }

        setCargando(true);
        setError(null);

        // Capturamos la fecha actual en formato YYYY-MM-DD
        const hoy = new Date().toISOString().split('T')[0];
        // Capturamos la hora actual en formato HH:MM
        const horaSalida = new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false });

        // Simulamos la lista de pasajeros (En un entorno real, estos vendrían de la base de datos de la contratista)
        // Añadimos 3 pasajeros de prueba para verificar el funcionamiento
        const listaPasajerosSimulada = [
            { codigo_cedula: "34903", nombres: "ZAMBRANO CENTENO ROSALES", cargo: "ATUNERA" },
            { codigo_cedula: "35649", nombres: "SOLEDISPA ZAMBRANO CARLOS", cargo: "ATUNERA" },
            { codigo_cedula: "0922334455", nombres: "MENDOZA ALVARADO PEDRO", cargo: "LOGISTICA" }
        ];

        try {
            const payload = {
                informacion_viaje: {
                    ruta,
                    ida_retorno: tipoRuta === 'ENTRADA' ? 'VIAJE HACIA PLANTA / CAMARONERA' : 'RETORNO DE VIAJE DESDE PROVINCIA',
                    expreso_nro: 5, // Número de expreso fijo o dinámico
                    fecha: hoy,
                    placa: placa.toUpperCase().trim(),
                    hora_salida: horaSalida,
                    chofer_nombre: usuario.nombre,
                    tipo_ruta: tipoRuta
                },
                pasajeros_a_bordo: listaPasajerosSimulada
            };

            const respuesta = await api.post('/viajes/iniciar', payload);

            if (respuesta.data.ok) {
                // Pasamos los datos del viaje activo y la lista al estado global
                onViajeIniciado({
                    viajeId: respuesta.data.viajeId,
                    detalles: payload.informacion_viaje,
                    pasajeros: listaPasajerosSimulada
                });
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.msg || 'Error al iniciar la ruta en el servidor.');
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4">
            <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700">
                
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-amber-500">Configuración de Ruta</h2>
                    <p className="text-slate-400 text-xs mt-1">Registre los datos de la unidad antes de arrancar</p>
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-200 text-xs p-3 rounded-lg mb-4 text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleIniciar} className="space-y-5">
                    {/* Selector de Ruta */}
                    <div>
                        <label className="block text-slate-300 text-xs font-semibold mb-1.5">Seleccionar Ruta</label>
                        <select 
                            className="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-amber-500"
                            value={ruta}
                            onChange={(e) => setRuta(e.target.value)}
                        >
                            <option value="">-- Seleccione una Ruta --</option>
                            {rutasDisponibles.map((r, index) => (
                                <option key={index} value={r}>{r}</option>
                            ))}
                        </select>
                    </div>

                    {/* Campo Placa */}
                    <div>
                        <label className="block text-slate-300 text-xs font-semibold mb-1.5">Placa del Bus Actual</label>
                        <input 
                            type="text" 
                            placeholder="Ej: PZU-0722"
                            maxLength={8}
                            className="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-amber-500 uppercase"
                            value={placa}
                            onChange={(e) => setPlaca(e.target.value)}
                        />
                    </div>

                    {/* Selector Tipo de Ruta (Entrada / Salida) */}
                    <div>
                        <label className="block text-slate-300 text-xs font-semibold mb-2">Sentido de la Ruta</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                className={`py-3 rounded-xl font-bold text-sm border transition-all ${tipoRuta === 'ENTRADA' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-900 text-slate-400 border-slate-700'}`}
                                onClick={() => setTipoRuta('ENTRADA')}
                            >
                                ☀️ Entrada (Hacia Planta)
                            </button>
                            <button
                                type="button"
                                className={`py-3 rounded-xl font-bold text-sm border transition-all ${tipoRuta === 'SALIDA' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-900 text-slate-400 border-slate-700'}`}
                                onClick={() => setTipoRuta('SALIDA')}
                            >
                                🌙 Salida (A Hogares)
                            </button>
                        </div>
                    </div>

                    {/* Botón de Envío */}
                    <button 
                        type="submit"
                        disabled={cargando}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-600 text-slate-950 font-bold py-3.5 rounded-xl transition-all shadow-lg active:scale-95 text-base mt-2"
                    >
                        {cargando ? 'Registrando en la Nube...' : '🚀 Iniciar Operación'}
                    </button>
                </form>

            </div>
        </div>
    );
};

export default InicioViaje;
