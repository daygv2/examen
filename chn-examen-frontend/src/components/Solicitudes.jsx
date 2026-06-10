import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/api';
// 🆕 Importamos el componente de modal institucional
import ModalConfirmacion from './ModalConfirmacion';

export default function Solicitudes() {
    // Estados para el formulario
    const [clientes, setClientes] = useState([]);
    const [idClienteSeleccionado, setIdClienteSeleccionado] = useState('');
    const [montoSolicitado, setMontoSolicitado] = useState('');
    const [plazoMeses, setPlazoMeses] = useState('');

    // Historial del cliente seleccionado
    const [solicitudes, setSolicitudes] = useState([]);

    // ESTADOS PARA EL DROPDOWN PREDICTIVO FLOTANTE
    const [busqueda, setBusqueda] = useState('');
    const [mostrarDropdown, setMostrarDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // 🆕 ESTADOS PARA CONTROLAR LOS MODALES Y EL DICTAMEN INTEGRADO
    const [modal, setModal] = useState({ isOpen: false, tipo: 'info', titulo: '', mensaje: '' });
    const [idSolicitudAEditar, setIdSolicitudAEditar] = useState(null);
    const [estadoDestino, setEstadoDestino] = useState('');
    const [comentariosDictamen, setComentariosDictamen] = useState('');
    const [cargando, setCargando] = useState(false);

    // Cargar la lista de clientes inicial
    useEffect(() => {
        cargarClientesDropdown();

        const clickAfuera = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setMostrarDropdown(false);
            }
        };
        document.addEventListener("mousedown", clickAfuera);
        return () => document.removeEventListener("mousedown", clickAfuera);
    }, []);

    // Cada vez que quede fijo un cliente, cargamos su historial de créditos
    useEffect(() => {
        if (idClienteSeleccionado) {
            cargarHistorialSolicitudes(idClienteSeleccionado);
        } else {
            setSolicitudes([]);
        }
    }, [idClienteSeleccionado]);

    const cargarClientesDropdown = async () => {
        try {
            const datos = await apiService.obtenerClientes();
            setClientes(datos);
        } catch (error) {
            console.error("Error al cargar clientes en solicitudes:", error);
        }
    };

    const cargarHistorialSolicitudes = async (id) => {
        try {
            const datos = await apiService.obtenerPrestamosPorCliente(id);
            setSolicitudes(datos);
        } catch (error) {
            console.error("Error al traer solicitudes:", error);
        }
    };

    const manejarCrearSolicitud = async (e) => {
        e.preventDefault();

        if (!idClienteSeleccionado) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '⚠️ Selección Requerida',
                mensaje: 'Por favor, identifique y elija un cliente válido para radicar la solicitud.'
            });
            return;
        }

        const nuevaSolicitud = {
            idCliente: parseInt(idClienteSeleccionado),
            montoSolicitado: parseFloat(montoSolicitado),
            plazoMeses: parseInt(plazoMeses)
        };

        setCargando(true);
        try {
            await apiService.solicitarPrestamo(nuevaSolicitud);
            // 🆕 Activamos modal de confirmación limpio en vez del alert()
            setModal({
                isOpen: true, tipo: 'exito',
                titulo: '🚀 Crédito Radicado',
                mensaje: 'La solicitud de préstamo fue ingresada con éxito al sistema en estado EN PROCESO.'
            });
            setMontoSolicitado('');
            setPlazoMeses('');
            cargarHistorialSolicitudes(idClienteSeleccionado);
        } catch (error) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '💥 Error Operativo',
                mensaje: 'Ocurrió un error en el servidor al intentar radicar la solicitud.'
            });
        } finally {
            setCargando(false);
        }
    };

    // 🆕 Configura el modal corporativo para sustituir al window.prompt()
    const abrirModalResolucion = (idSolicitud, estado) => {
        setIdSolicitudAEditar(idSolicitud);
        setEstadoDestino(estado);
        setComentariosDictamen('');
        setModal({
            isOpen: true,
            tipo: estado === 'APROBADO' ? 'exito' : 'alerta',
            titulo: `⚖️ Dictamen del Comité: ${estado}`,
            textMessage: estado === 'APROBADO' ? 'exito' : 'alerta',
            mensaje: `Ingrese los motivos o justificaciones técnicas para dejar la solicitud de crédito #${idSolicitud} bajo el estado institucional de: ${estado}.`
        });
    };

    // 🆕 Envía la resolución final al backend desde el formulario del modal
    const procesarResolucionOficial = async () => {
        const resolucionDTO = {
            estado: estadoDestino,
            detallesResolucion: comentariosDictamen || "Dictamen aplicado bajo normativas institucionales vigentes."
        };

        setCargando(true);
        try {
            await apiService.resolverSolicitud(idSolicitudAEditar, resolucionDTO);
            setIdSolicitudAEditar(null);
            setModal({ isOpen: false });
            cargarHistorialSolicitudes(idClienteSeleccionado);
        } catch (error) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '❌ Falla de Dictamen',
                mensaje: 'No se pudo registrar la resolución oficial en el core bancario.'
            });
        } finally {
            setCargando(false);
        }
    };

    // Filtrado en tiempo real en la RAM de la Mac
    const clientesFiltrados = clientes.filter(c => {
        const termino = busqueda.toLowerCase();
        return (
            c.nombre.toLowerCase().includes(termino) ||
            c.apellido.toLowerCase().includes(termino) ||
            c.dpi.includes(termino)
        );
    });

    // Fijar el cliente seleccionado y cerrar la lista
    const seleccionarCliente = (cliente) => {
        setIdClienteSeleccionado(cliente.idCliente.toString());
        setBusqueda(`${cliente.apellido}, ${cliente.nombre} (DPI: ${cliente.dpi})`);
        setMostrarDropdown(false);
    };

    return (
        <div style={{ padding: '20px' }}>

            {/* 🆕 CONTROLADOR DEL MODAL CORPORATIVO CON FORMULARIO INTEGRADO */}
            <ModalConfirmacion
                isOpen={modal.isOpen}
                tipo={modal.tipo}
                titulo={modal.titulo}
                mensaje={modal.mensaje}
                onClose={() => {
                    if (idSolicitudAEditar) setIdSolicitudAEditar(null);
                    setModal({ ...modal, isOpen: false });
                }}
                // Si el analista presionó un dictamen, inyectamos la caja de comentarios adentro del modal
                hijos={idSolicitudAEditar && modal.isOpen ? (
                    <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <textarea
                            rows="3"
                            placeholder="Describa el dictamen técnico o las razones legales aquí..."
                            value={comentariosDictamen}
                            onChange={e => setComentariosDictamen(e.target.value)}
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', fontFamily: 'sans-serif' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '5px' }}>
                            <button
                                onClick={() => { setIdSolicitudAEditar(null); setModal({ isOpen: false }); }}
                                style={{ padding: '8px 15px', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={procesarResolucionOficial}
                                style={{ padding: '8px 15px', background: modal.tipo === 'exito' ? '#4cd137' : '#e84118', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                Registrar Dictamen
                            </button>
                        </div>
                    </div>
                ) : null}
            />

            <h2>Ingreso de Nueva Solicitud de Crédito</h2>

            <form onSubmit={manejarCrearSolicitud} style={{ marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '500px' }}>

                {/* CONTENEDOR DEL BUSCADOR PREDICTIVO FLOTANTE */}
                <div ref={dropdownRef} style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontWeight: 'bold', marginBottom: '8px' }}>Buscar Cliente Solicitante:</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="🔍 Digite DPI o Nombre para buscar..."
                            value={busqueda}
                            onFocus={() => {
                                setMostrarDropdown(true);
                                if (idClienteSeleccionado) setBusqueda('');
                            }}
                            onChange={e => {
                                setBusqueda(e.target.value);
                                setMostrarDropdown(true);
                                if (!e.target.value) setIdClienteSeleccionado('');
                            }}
                            style={{ width: '100%', padding: '12px', paddingRight: '35px', borderRadius: '6px', border: '2px solid #3c6382', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                        <span style={{ position: 'absolute', right: '15px', top: '35%', color: '#3c6382', pointerEvents: 'none', fontSize: '12px' }}>▼</span>
                    </div>

                    {/* MENÚ DESPLEGABLE FLOTANTE */}
                    {mostrarDropdown && (
                        <div style={{
                            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                            maxHeight: '180px', overflowY: 'auto', border: '1px solid #ccc',
                            borderRadius: '0 0 6px 6px', backgroundColor: '#ffffff', boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                            marginTop: '2px'
                        }}>
                            {clientesFiltrados.length > 0 ? (
                                clientesFiltrados.map(c => {
                                    const esElSeleccionado = parseInt(idClienteSeleccionado) === c.idCliente;
                                    return (
                                        <div
                                            key={c.idCliente}
                                            onClick={() => seleccionarCliente(c)}
                                            style={{
                                                padding: '12px 15px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #f1f2f6',
                                                backgroundColor: esElSeleccionado ? '#ebf3f9' : '#ffffff',
                                                color: '#2c3e50',
                                                fontWeight: esElSeleccionado ? 'bold' : 'normal'
                                            }}
                                        >
                                            👤 {c.apellido}, {c.nombre}
                                            <span style={{ float: 'right', fontSize: '12px', opacity: 0.7 }}>DPI: {c.dpi}</span>
                                        </div>
                                    );
                                })
                            ) : (
                                <p style={{ padding: '12px', color: '#e84118', margin: 0, fontSize: '13px', textAlign: 'center' }}>❌ Sin coincidencias.</p>
                            )}
                        </div>
                    )}
                </div>

                {/* LOS DEMÁS CAMPOS SÓLO APARECEN SI YA SE SELECCIONÓ UN TITULAR */}
                {idClienteSeleccionado && (
                    <>
                        <div className="floating-group" style={{ marginBottom: '15px' }}>
                            <input
                                type="number"
                                step="1"
                                min={"1"}
                                placeholder=" "
                                value={montoSolicitado}
                                onChange={e => setMontoSolicitado(e.target.value)}
                                required
                            />
                            <label>Monto Solicitado (Quetzales)</label>
                        </div>

                        <div className="floating-group" style={{ marginBottom: '15px' }}>
                            <input
                                type="number"
                                min="1"
                                placeholder=" "
                                value={plazoMeses}
                                onChange={e => setPlazoMeses(e.target.value)}
                                required
                            />
                            <label>Plazo de Amortización (Meses)</label>
                        </div>

                        <button type="submit" disabled={cargando} style={{ backgroundColor: '#0a3d62', color: 'white', padding: '12px', cursor: 'pointer', border: 'none', fontWeight: 'bold', borderRadius: '4px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
                            {cargando && <span className="spinner" />}
                            🚀 Radicar Solicitud de Crédito
                        </button>
                    </>
                )}
            </form>

            <h2>Historial y Estados de Solicitudes</h2>
            {idClienteSeleccionado ? (
                <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', backgroundColor: 'white' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#3c6382', color: 'white' }}>
                            <th>ID Solicitud</th>
                            <th>Monto Solicitado</th>
                            <th>Plazo</th>
                            <th>Tasa Anual</th>
                            <th>Estado Actual</th>
                            <th>Resolución del Comité</th>
                            <th>Acciones de Dictamen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {solicitudes.length > 0 ? (
                            solicitudes.map(p => (
                                <tr key={p.idSolicitud}>
                                    <td>{p.idSolicitud}</td>
                                    <td style={{ fontWeight: 'bold' }}>Q{p.montoSolicitado.toFixed(2)}</td>
                                    <td>{p.plazoMeses} Meses</td>
                                    <td>{p.tasaInteres}%</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            color: 'white',
                                            fontWeight: 'bold',
                                            backgroundColor: p.estado === 'EN PROCESO' ? '#f1c40f' : p.estado === 'APROBADO' ? '#4cd137' : '#e84118'
                                        }}>
                                            {p.estado}
                                        </span>
                                    </td>
                                    <td>{p.detallesResolucion || 'Pendiente de evaluación.'}</td>
                                    <td>
                                        {p.estado === 'EN PROCESO' ? (
                                            <div style={{ display: 'flex', gap: '5px' }}>
                                                <button onClick={() => abrirModalResolucion(p.idSolicitud, 'APROBADO')} style={{ backgroundColor: '#4cd137', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>
                                                    Aprobar
                                                </button>
                                                <button onClick={() => abrirModalResolucion(p.idSolicitud, 'RECHAZADO')} style={{ backgroundColor: '#e84118', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>
                                                    Rechazar
                                                </button>
                                            </div>
                                        ) : (
                                            <span style={{ color: '#7f8c8d', fontStyle: 'italic' }}>Solicitud Cerrada</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', color: '#7f8c8d' }}>Este cliente no registra solicitudes vigentes.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            ) : (
                <p style={{ color: '#7f8c8d', fontStyle: 'italic' }}>Seleccione un cliente arriba para auditar su historial crediticio.</p>
            )}
        </div>
    );
}