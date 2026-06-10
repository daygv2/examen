import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/api';
// 🆕 Importamos el componente de modal institucional
import ModalConfirmacion from './ModalConfirmacion';

export default function Pagos() {
    const [clientes, setClientes] = useState([]);
    const [idClienteSeleccionado, setIdClienteSeleccionado] = useState('');
    const [creditosActivos, setCreditosActivos] = useState([]);

    // Estados para el formulario de cobro
    const [idPrestamoSeleccionado, setIdPrestamoSeleccionado] = useState('');
    const [montoAbono, setMontoAbono] = useState('');
    const [cuotaSugerida, setCuotaSugerida] = useState(0);

    // Texto de búsqueda interactiva
    const [busqueda, setBusqueda] = useState('');
    const [mostrarDropdown, setMostrarDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // 🆕 ESTADOS PARA EL COMBO DE CRÉDITO PERSONALIZADO
    const [mostrarDropdownCreditos, setMostrarDropdownCreditos] = useState(false);
    const [textoCreditoSeleccionado, setTextoCreditoSeleccionado] = useState('');
    const dropdownCreditosRef = useRef(null);

    // Estado para el váucher virtual (Ticket de Caja)
    const [ticketRecibo, setTicketRecibo] = useState(null);

    // 🆕 ESTADOS PARA LOS NUEVOS MODALES CORPORATIVOS
    const [modal, setModal] = useState({ isOpen: false, tipo: 'info', titulo: '', mensaje: '' });
    const [idSolicitudParaMora, setIdSolicitudParaMora] = useState(null);
    const [valorMoraEntrada, setValorMoraEntrada] = useState('');
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        cargarClientesDropdown();

        const clickAfuera = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setMostrarDropdown(false);
            }
            if (dropdownCreditosRef.current && !dropdownCreditosRef.current.contains(e.target)) {
                setMostrarDropdownCreditos(false);
            }
        };
        document.addEventListener("mousedown", clickAfuera);
        return () => document.removeEventListener("mousedown", clickAfuera);
    }, []);

    useEffect(() => {
        if (idClienteSeleccionado) {
            cargarCreditos(idClienteSeleccionado);
            setIdPrestamoSeleccionado('');
            setTextoCreditoSeleccionado('');
            setMontoAbono('');
            setCuotaSugerida(0);
            setTicketRecibo(null);
        } else {
            setCreditosActivos([]);
            setTextoCreditoSeleccionado('');
        }
    }, [idClienteSeleccionado]);

    useEffect(() => {
        if (idPrestamoSeleccionado) {
            const prestamo = creditosActivos.find(c => c.idSolicitud === parseInt(idPrestamoSeleccionado));
            if (prestamo) {
                const totalDeudaInicial = prestamo.montoSolicitado + prestamo.montoInteresTotal;
                const mensualidadBase = totalDeudaInicial / prestamo.plazoMeses;
                setCuotaSugerida(mensualidadBase + prestamo.montoMoraAcumulada);
            }
        } else {
            setCuotaSugerida(0);
        }
    }, [idPrestamoSeleccionado, creditosActivos]);

    const cargarClientesDropdown = async () => {
        try {
            const datos = await apiService.obtenerClientes();
            setClientes(datos);
        } catch (error) {
            console.error("Error al cargar clientes en pagos:", error);
        }
    };

    const cargarCreditos = async (id) => {
        try {
            const datos = await apiService.obtenerCreditosAprobados(id);
            setCreditosActivos(datos);
        } catch (error) {
            console.error("Error al cargar créditos activos:", error);
        }
    };

    const manejarAbono = async (e) => {
        e.preventDefault();

        if (!idPrestamoSeleccionado) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '⚠️ Selección Requerida',
                mensaje: 'Por favor, seleccione el número de préstamo que desea afectar.'
            });
            return;
        }

        const prestamoActual = creditosActivos.find(c => c.idSolicitud === parseInt(idPrestamoSeleccionado));
        const abonoValor = parseFloat(montoAbono);

        // 🆕 Reemplazo de alertas tradicionales por modales informativos
        if (abonoValor <= 0) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '❌ Monto Inválido',
                mensaje: 'Operación denegada. El monto a pagar en caja debe ser estrictamente mayor a Q0.00.'
            });
            return;
        }

        if (abonoValor > prestamoActual.saldoPendiente) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '⚠️ Alerta de Sobrepago',
                mensaje: `No puede abonar Q${abonoValor.toFixed(2)} debido a que el saldo liquidable actual de este préstamo es de Q${prestamoActual.saldoPendiente.toFixed(2)}.`
            });
            return;
        }

        const dto = {
            idSolicitud: parseInt(idPrestamoSeleccionado),
            montoPagado: abonoValor
        };

        setCargando(true);
        try {
            const res = await apiService.registrarPago(dto);
            if (res.ok) {
                const clienteTitular = clientes.find(c => c.idCliente === parseInt(idClienteSeleccionado));

                setTicketRecibo({
                    transaccionId: Math.floor(100000 + Math.random() * 900000),
                    fechaHora: new Date().toLocaleString('es-GT'),
                    cliente: `${clienteTitular.nombre} ${clienteTitular.apellido}`,
                    dpi: clienteTitular.dpi,
                    idPrestamo: idPrestamoSeleccionado,
                    montoAbonado: abonoValor,
                    saldoAnterior: prestamoActual.saldoPendiente,
                    nuevoSaldo: prestamoActual.saldoPendiente - abonoValor
                });

                setMontoAbono('');
                cargarCreditos(idClienteSeleccionado);
            } else {
                setModal({
                    isOpen: true, tipo: 'alerta',
                    titulo: '💥 Error Operativo',
                    mensaje: 'El servidor de caja rechazó la transacción. Intente de nuevo.'
                });
            }
        } catch (error) {
            setModal({
                isOpen: true, tipo: 'alerta',
                titulo: '📡 Falla de Comunicación',
                mensaje: 'Error de conexión con el módulo financiero del backend.'
            });
        } finally {
            setCargando(false);
        }
    };

    // 🆕 Configura el modal corporativo para sustituir al window.prompt()
    const abrirModalMora = (idSolicitud) => {
        setIdSolicitudParaMora(idSolicitud);
        setValorMoraEntrada('');
        setModal({
            isOpen: true,
            tipo: 'alerta',
            titulo: '⚡ Cargar Penalización por Mora',
            mensaje: `Escriba el monto en quetzales que se le sumará al saldo pendiente del préstamo #${idSolicitud}:`
        });
    };

    // 🆕 Envía la mora al backend desde el modal personalizado
    const procesarAplicarMora = async () => {
        const penalizacion = parseFloat(valorMoraEntrada);
        if (!penalizacion || isNaN(penalizacion) || penalizacion <= 0) {
            alert("Por favor ingrese un monto válido.");
            return;
        }

        setCargando(true);
        try {
            await apiService.aplicarMora(idSolicitudParaMora, penalizacion);
            setIdSolicitudParaMora(null);
            setModal({ isOpen: false });
            cargarCreditos(idClienteSeleccionado);
        } catch (error) {
            alert("No se pudo inyectar el recargo por mora.");
        } finally {
            setCargando(false);
        }
    };

    const clientesFiltrados = clientes.filter(c => {
        const termino = busqueda.toLowerCase();
        return (
            c.nombre.toLowerCase().includes(termino) ||
            c.apellido.toLowerCase().includes(termino) ||
            c.dpi.includes(termino)
        );
    });

    const seleccionarCliente = (cliente) => {
        setIdClienteSeleccionado(cliente.idCliente.toString());
        setBusqueda(`${cliente.apellido}, ${cliente.nombre} (DPI: ${cliente.dpi})`);
        setMostrarDropdown(false);
        // Limpiar selección de crédito previa
        setIdPrestamoSeleccionado('');
        setTextoCreditoSeleccionado('');
    };

    const seleccionarCredito = (c) => {
        setIdPrestamoSeleccionado(c.idSolicitud.toString());
        setTextoCreditoSeleccionado(`Préstamo ID: #${c.idSolicitud} (Monto original: Q${c.montoSolicitado.toFixed(2)})`);
        setMostrarDropdownCreditos(false);
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>

            {/* 🆕 CONTROLADOR DEL MODAL CORPORATIVO UNIFICADO */}
            <ModalConfirmacion
                isOpen={modal.isOpen}
                tipo={modal.tipo}
                titulo={modal.titulo}
                mensaje={modal.mensaje}
                onClose={() => {
                    if (idSolicitudParaMora) setIdSolicitudParaMora(null);
                    setModal({ ...modal, isOpen: false });
                }}
                // Si el analista presionó cargar mora, inyectamos la caja de texto dentro del modal
                hijos={idSolicitudParaMora && modal.isOpen ? (
                    <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder="Q0.00"
                            value={valorMoraEntrada}
                            onChange={e => setValorMoraEntrada(e.target.value)}
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '5px' }}>
                            <button
                                onClick={() => { setIdSolicitudParaMora(null); setModal({ isOpen: false }); }}
                                style={{ padding: '8px 15px', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={procesarAplicarMora}
                                style={{ padding: '8px 15px', background: '#e84118', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                Aplicar Recargo
                            </button>
                        </div>
                    </div>
                ) : null}
            />

            {/* ESTILOS CSS CONFIGURADOS PARA TICKETERA TÉRMICA DE 80MM */}
            <style>{`
                @media print {
                    @page {
                        size: 80mm auto;
                        margin: 0;
                    }
                    body * {
                        visibility: hidden;
                    }
                    .seccion-ticket, .seccion-ticket * {
                        visibility: visible;
                    }
                    .seccion-ticket {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 74mm;
                        padding: 5px !important;
                        border: none !important;
                        box-shadow: none !important;
                        margin: 0 !important;
                        background-color: white !important;
                    }
                    .btn-imprimir {
                        display: none !important;
                    }
                }
            `}</style>

            {/* PANEL IZQUIERDO: BUSCADOR Y COBRO */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ color: '#0a3d62', marginBottom: '20px', borderBottom: '2px solid #f5f6fa', paddingBottom: '10px' }}>
                        📥 Receptoría de Pagos en Efectivo
                    </h3>

                    <div ref={dropdownRef} style={{ marginBottom: '20px', position: 'relative' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>1. Identificar Cliente (DPI o Nombre):</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="🔍 Escriba para buscar..."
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

                        {mostrarDropdown && (
                            <div style={{
                                position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                                maxHeight: '180px', overflowY: 'auto', border: '1px solid #ccc',
                                borderRadius: '0 0 6px 6px', backgroundColor: '#ffffff', boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                                marginTop: '2px'
                            }}>
                                {clientesFiltrados.length > 0 ? (
                                    clientesFiltrados.map(c => (
                                        <div
                                            key={c.idCliente}
                                            onClick={() => seleccionarCliente(c)}
                                            style={{ padding: '12px 15px', cursor: 'pointer', borderBottom: '1px solid #f1f2f6', backgroundColor: parseInt(idClienteSeleccionado) === c.idCliente ? '#ebf3f9' : '#ffffff', color: '#2c3e50' }}
                                        >
                                            👤 {c.apellido}, {c.nombre}
                                            <span style={{ float: 'right', fontSize: '12px', opacity: 0.7 }}>DPI: {c.dpi}</span>
                                        </div>
                                    ))
                                ) : (
                                    <p style={{ padding: '12px', color: '#e84118', margin: 0, fontSize: '13px', textAlign: 'center' }}>❌ Sin coincidencias.</p>
                                )}
                            </div>
                        )}
                    </div>

                    {idClienteSeleccionado && (
                        <form onSubmit={manejarAbono} style={{ display: 'flex', flexDirection: 'column', gap: '20px', borderTop: '2px dashed #f5f6fa', paddingTop: '15px' }}>
                            {/* CONTENEDOR DEL COMBO DE CRÉDITO PERSONALIZADO */}
                            <div ref={dropdownCreditosRef} style={{ display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
                                <label style={{ fontWeight: 'bold', display: 'block', fontSize: '14px', color: '#2c3e50' }}>2. Seleccione el Crédito Activo:</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="text"
                                        readOnly
                                        placeholder="-- Seleccionar cuenta de préstamo --"
                                        value={textoCreditoSeleccionado}
                                        onClick={() => setMostrarDropdownCreditos(!mostrarDropdownCreditos)}
                                        style={{ width: '100%', padding: '12px', paddingRight: '35px', borderRadius: '6px', border: '2px solid #3c6382', fontSize: '14px', boxSizing: 'border-box', backgroundColor: '#fff', cursor: 'pointer', outline: 'none' }}
                                    />
                                    <span style={{ position: 'absolute', right: '15px', top: '35%', color: '#3c6382', pointerEvents: 'none', fontSize: '12px' }}>▼</span>
                                </div>

                                {mostrarDropdownCreditos && (
                                    <div style={{
                                        position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                                        maxHeight: '180px', overflowY: 'auto', border: '1px solid #ccc',
                                        borderRadius: '0 0 6px 6px', backgroundColor: '#ffffff', boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                                        marginTop: '2px'
                                    }}>
                                        {creditosActivos.length > 0 ? (
                                            creditosActivos.map(c => {
                                                const esElSeleccionado = parseInt(idPrestamoSeleccionado) === c.idSolicitud;
                                                return (
                                                    <div
                                                        key={c.idSolicitud}
                                                        onClick={() => seleccionarCredito(c)}
                                                        style={{
                                                            padding: '12px 15px',
                                                            cursor: 'pointer',
                                                            borderBottom: '1px solid #f1f2f6',
                                                            backgroundColor: esElSeleccionado ? '#ebf3f9' : '#ffffff',
                                                            color: '#2c3e50',
                                                            fontWeight: esElSeleccionado ? 'bold' : 'normal',
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center'
                                                        }}
                                                    >
                                                        <span>🏦 Préstamo ID: #{c.idSolicitud}</span>
                                                        <span style={{ fontSize: '13px', color: '#0a3d62', fontWeight: 'bold' }}>Original: Q{c.montoSolicitado.toFixed(2)}</span>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <p style={{ padding: '12px', color: '#e84118', margin: 0, fontSize: '13px', textAlign: 'center' }}>❌ Este cliente no tiene préstamos activos.</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {idPrestamoSeleccionado && cuotaSugerida > 0 && (
                                <div style={{ backgroundColor: '#ebf3f9', padding: '15px', borderRadius: '6px', borderLeft: '5px solid #0a3d62' }}>
                                    <span style={{ fontSize: '14px', color: '#555', display: 'block' }}>💡 Información para Ventanilla:</span>
                                    <strong style={{ fontSize: '18px', color: '#0a3d62', display: 'block', marginTop: '5px' }}>
                                        Cuota Sugerida: Q{cuotaSugerida.toFixed(2)} / mes
                                    </strong>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontWeight: 'bold', display: 'block', fontSize: '14px', color: '#2c3e50' }}>3. Efectivo Recibido en Caja (Q):</label>
                                <input
                                    type="number"
                                    step="1"
                                    min="1"
                                    placeholder="0.00"
                                    value={montoAbono}
                                    onChange={e => setMontoAbono(e.target.value)}
                                    required
                                    style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '2px solid #3c6382', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>

                            <button type="submit" disabled={cargando} style={{ backgroundColor: '#4cd137', color: 'white', padding: '12px', cursor: 'pointer', border: 'none', fontWeight: 'bold', borderRadius: '4px', fontSize: '15px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
                                {cargando && <span className="spinner" />}
                                💵 Aplicar Pago en Caja
                            </button>
                        </form>
                    )}
                </div>

                {/* VÁUCHER OPERATIVO AJUSTADO A 80MM */}
                {ticketRecibo && (
                    <div className="seccion-ticket" style={{ backgroundColor: '#fcfcfc', border: '2px dashed #b2bec3', padding: '20px', borderRadius: '6px', fontFamily: 'monospace', color: '#2d3436', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                        <div style={{ textAlign: 'center', borderBottom: '1px dashed #2d3436', paddingBottom: '10px', marginBottom: '10px' }}>
                            <h4 style={{ margin: 0, fontSize: '14px', color: '#0a3d62' }}>EL CRÉDITO HIPOTECARIO NACIONAL</h4>
                            <small style={{ fontSize: '11px' }}>AGENCIA CENTRAL VIRTUAL</small><br />
                            <small style={{ fontSize: '11px', fontWeight: 'bold' }}>COMPROBANTE DE PAGO</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px' }}>
                            <div><strong>No. TX:</strong> #{ticketRecibo.transaccionId}</div>
                            <div><strong>Fecha:</strong> {ticketRecibo.fechaHora}</div>
                            <div><strong>Cliente:</strong> {ticketRecibo.cliente}</div>
                            <div><strong>DPI:</strong> {ticketRecibo.dpi}</div>
                            <div><strong>Ref Cred:</strong> Préstamo #{ticketRecibo.idPrestamo}</div>
                            <div style={{ borderBottom: '1px dashed #ccc', margin: '4px 0' }}></div>
                            <div>Saldo Anterior: Q{ticketRecibo.saldoAnterior.toFixed(2)}</div>
                            <div style={{ fontSize: '12px', color: '#27ae60', fontWeight: 'bold' }}>EFECTIVO REC.: Q{ticketRecibo.montoAbonado.toFixed(2)}</div>
                            <div style={{ borderBottom: '1px dashed #ccc', margin: '4px 0' }}></div>
                            <div style={{ fontSize: '12px', color: '#0a3d62', fontWeight: 'bold' }}>NUEVO SALDO: Q{ticketRecibo.nuevoSaldo.toFixed(2)}</div>
                        </div>
                        <div className="btn-imprimir" style={{ textAlign: 'center', marginTop: '15px', paddingTop: '10px', borderTop: '1px dashed #2d3436' }}>
                            <button
                                onClick={() => window.print()}
                                style={{ backgroundColor: '#3c6382', color: 'white', border: 'none', padding: '6px 15px', cursor: 'pointer', fontFamily: 'sans-serif', fontWeight: 'bold', borderRadius: '4px' }}
                            >
                                🖨️ Mandar a Ticketera (PDF)
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* PANEL DERECHO: DETALLES DE SALDOS EN TIEMPO REAL */}
            <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ color: '#0a3d62', marginBottom: '20px', borderBottom: '2px solid #f5f6fa', paddingBottom: '10px' }}>
                    📊 Resumen de Saldos del Cliente
                </h3>

                {idClienteSeleccionado ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {creditosActivos.length > 0 ? (
                            creditosActivos.map(c => (
                                <div key={c.idSolicitud} style={{ border: '1px solid #dcdde1', padding: '15px', borderRadius: '6px', position: 'relative', backgroundColor: '#fff' }}>
                                    <span style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: '#0a3d62', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }}>
                                        ID: #{c.idSolicitud}
                                    </span>

                                    <h4 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>🏦 Estado del Crédito</h4>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '14px' }}>
                                        <div><strong>Monto otorgado:</strong> Q{c.montoSolicitado.toFixed(2)}</div>
                                        <div><strong>Plazo pactado:</strong> {c.plazoMeses} meses</div>
                                        <div><strong>Interés total:</strong> Q{c.montoInteresTotal.toFixed(2)}</div>
                                        <div style={{ color: c.montoMoraAcumulada > 0 ? '#e84118' : 'inherit', fontWeight: c.montoMoraAcumulada > 0 ? 'bold' : 'normal' }}>
                                            <strong>Mora cargada:</strong> Q{c.montoMoraAcumulada.toFixed(2)}
                                        </div>
                                    </div>

                                    <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px dashed #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ fontSize: '12px', color: '#747d8c', display: 'block', fontWeight: 'bold' }}>SALDO PENDIENTE:</span>
                                            <span style={{ fontSize: '22px', fontWeight: '800', color: '#0a3d62', letterSpacing: '-0.5px' }}>Q{c.saldoPendiente.toFixed(2)}</span>
                                        </div>

                                        <button
                                            onClick={() => abrirModalMora(c.idSolicitud)}
                                            style={{
                                                backgroundColor: '#e84118',
                                                color: 'white',
                                                border: 'none',
                                                padding: '8px 16px',
                                                cursor: 'pointer',
                                                borderRadius: '6px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                boxShadow: '0 4px 10px rgba(232, 65, 24, 0.25)',
                                                transition: 'all 0.2s ease-in-out'
                                            }}
                                            onMouseOver={e => {
                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                                e.currentTarget.style.boxShadow = '0 6px 14px rgba(232, 65, 24, 0.4)';
                                            }}
                                            onMouseOut={e => {
                                                e.currentTarget.style.transform = 'none';
                                                e.currentTarget.style.boxShadow = '0 4px 10px rgba(232, 65, 24, 0.25)';
                                            }}
                                        >
                                            ⚡ Cargar Mora
                                        </button>
                                    </div>

                                    {/* HISTORIAL DE ABONOS EN UN GRID ELEGANTE */}
                                    <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px solid #f1f2f6' }}>
                                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#3c6382', display: 'block', marginBottom: '10px' }}>
                                            📜 Historial de Abonos Realizados:
                                        </span>
                                        {c.pagos && c.pagos.length > 0 ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                {/* Header del Grid */}
                                                <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px', padding: '8px 12px', backgroundColor: '#ebf3f9', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', color: '#0a3d62', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                    <span>ID Pago</span>
                                                    <span>Fecha y Hora</span>
                                                    <span style={{ textAlign: 'right' }}>Monto</span>
                                                </div>
                                                {/* Filas del Grid */}
                                                {c.pagos.map(p => (
                                                    <div key={p.idPago} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px', padding: '10px 12px', borderBottom: '1px solid #f1f2f6', fontSize: '13px', alignItems: 'center' }}>
                                                        <span style={{ fontWeight: 'bold', color: '#747d8c' }}>#{p.idPago}</span>
                                                        <span style={{ color: '#2f3542' }}>
                                                            {new Date(p.fechaPago.endsWith('Z') ? p.fechaPago : p.fechaPago + 'Z').toLocaleString('es-GT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                        <span style={{ textAlign: 'right', fontWeight: 'bold', color: '#2ecc71' }}>
                                                            Q{p.montoPagado.toFixed(2)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div style={{ padding: '12px', fontSize: '12px', color: '#747d8c', fontStyle: 'italic', backgroundColor: '#f9fafd', border: '1px dashed #ced6e0', borderRadius: '6px', textAlign: 'center' }}>
                                                ℹ️ No se registran abonos en caja para este préstamo.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#7f8c8d', fontStyle: 'italic', textAlign: 'center', marginTop: '20px' }}>
                                ℹ️ Este cliente no tiene préstamos activos.
                            </p>
                        )}
                    </div>
                ) : (
                    <p style={{ color: '#7f8c8d', fontStyle: 'italic', textAlign: 'center', marginTop: '20px' }}>
                        Seleccione un cliente usando el buscador predictivo flotante de la izquierda.
                    </p>
                )}
            </div>

        </div>
    );
}