import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import ModalConfirmacion from './ModalConfirmacion';

export default function Clientes() {
    const [clientes, setClientes] = useState([]);
    const [dpi, setDpi] = useState('');
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [fechaNacimiento, setFechaNacimiento] = useState('');
    const [direccion, setDireccion] = useState('');
    const [correo, setCorreo] = useState('');
    const [telefono, setTelefono] = useState('');

    // Estados para la referencia
    const [refNombre, setRefNombre] = useState('');
    const [refTelefono, setRefTelefono] = useState('');
    const [refParentesco, setRefParentesco] = useState('');

    // CONTROLAR LA EDICIÓN
    const [idEditando, setIdEditando] = useState(null);

    // 🆕 ESTADOS PARA LOS NUEVOS MODALES CORPORATIVOS
    const [modal, setModal] = useState({ isOpen: false, tipo: 'exito', titulo: '', mensaje: '' });
    const [idParaEliminar, setIdParaEliminar] = useState(null);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        cargarTodosLosClientes();
    }, []);

    const cargarTodosLosClientes = async () => {
        try {
            const datos = await apiService.obtenerClientes();
            setClientes(datos);
        } catch (error) {
            console.error("Error al traer clientes:", error);
        }
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();

        // 🆕 VALIDACIÓN DE DPI RIGUROSA (13 dígitos numéricos)
        if (dpi.length !== 13 || isNaN(dpi)) {
            setModal({
                isOpen: true,
                tipo: 'alerta',
                titulo: '⚠️ Error de Identificación',
                mensaje: 'El DPI guatemalteco debe contener exactamente 13 dígitos numéricos sin espacios ni guiones.'
            });
            return;
        }

        // 🆕 VALIDACIÓN DE EDAD INSTITUCIONAL (Mínimo 18 años)
        const hoy = new Date();
        const fechaNac = new Date(fechaNacimiento);
        let edad = hoy.getFullYear() - fechaNac.getFullYear();
        const mes = hoy.getMonth() - fechaNac.getMonth();
        if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) {
            edad--;
        }

        if (edad < 18) {
            setModal({
                isOpen: true,
                tipo: 'alerta',
                titulo: '🔞 Restricción de Edad',
                mensaje: `Operación rechazada. El cliente tiene ${edad} años. Por políticas del CHN, el titular de una cuenta de crédito debe ser mayor de edad (mínimo 18 años).`
            });
            return;
        }

        const clienteData = {
            dpi,
            nombre,
            apellido,
            fechaNacimiento,
            direccion,
            correoElectronico: correo,
            telefono,
            referencias: []
        };

        if (refNombre && refTelefono) {
            clienteData.referencias.push({
                nombreContacto: refNombre,
                telefonoContacto: refTelefono,
                parentesco: refParentesco
            });
        }

        setCargando(true);
        try {
            if (idEditando) {
                await apiService.editarCliente(idEditando, clienteData);
                setModal({
                    isOpen: true,
                    tipo: 'exito',
                    titulo: '✏️ Registro Actualizado',
                    mensaje: `La información del cliente ${nombre} ${apellido} se modificó con éxito en la base de datos.`
                });
            } else {
                await apiService.guardarCliente(clienteData);
                setModal({
                    isOpen: true,
                    tipo: 'exito',
                    titulo: '🎉 Registro Guardado',
                    mensaje: `El cuentahabiente ${nombre} ${apellido} fue incorporado correctamente al padrón del banco.`
                });
            }

            limpiarFormulario();
            cargarTodosLosClientes();
        } catch (error) {
            setModal({
                isOpen: true,
                tipo: 'alerta',
                titulo: '💥 Error de Persistencia',
                mensaje: 'Ocurrió un error al procesar los datos en el servidor de base de datos.'
            });
        } finally {
            setCargando(false);
        }
    };

    const iniciarEdicion = (c) => {
        setIdEditando(c.idCliente);
        setDpi(c.dpi);
        setNombre(c.nombre);
        setApellido(c.apellido);
        setFechaNacimiento(c.fechaNacimiento);
        setDireccion(c.direccion || '');
        setCorreo(c.correoElectronico || '');
        setTelefono(c.telefono || '');

        if (c.referencias && c.referencias.length > 0) {
            setRefNombre(c.referencias[0].nombreContacto);
            setRefTelefono(c.referencias[0].telefonoContacto);
            setRefParentesco(c.referencias[0].parentesco || '');
        } else {
            setRefNombre(''); setRefTelefono(''); setRefParentesco('');
        }
    };

    const cancelarEdicion = () => {
        limpiarFormulario();
    };

    const limpiarFormulario = () => {
        setIdEditando(null);
        setDpi(''); setNombre(''); setApellido(''); setFechaNacimiento('');
        setDireccion(''); setCorreo(''); setTelefono('');
        setRefNombre(''); setRefTelefono(''); setRefParentesco('');
    };

    // 🆕 Abre el modal interactivo personalizado para confirmar la eliminación
    const solicitarEliminar = (id) => {
        setIdParaEliminar(id);
        setModal({
            isOpen: true,
            tipo: 'alerta',
            titulo: '🚨 Confirmar Eliminación',
            mensaje: '¿Está seguro de que desea eliminar permanentemente a este cliente? Advertencia: Se borrarán todas sus solicitudes y cuentas de préstamo activas en cascada.'
        });
    };

    // 🆕 Ejecuta el borrado real si el usuario acepta desde el modal corporativo
    const ejecutarEliminarConfirmado = async () => {
        setCargando(true);
        try {
            await apiService.eliminarCliente(idParaEliminar);
            cargarTodosLosClientes();
            if (idEditando === idParaEliminar) limpiarFormulario();
            setIdParaEliminar(null);
            setModal({ isOpen: false });
        } catch (error) {
            setIdParaEliminar(null);
            setModal({
                isOpen: true,
                tipo: 'alerta',
                titulo: '❌ Error',
                mensaje: 'No se pudo completar la eliminación del cliente.'
            });
        } finally {
            setCargando(false);
        }
    };

    return (
        <div>
            {/* INYECCIÓN DEL MODAL CORPORATIVO UNIFICADO */}
            <ModalConfirmacion
                isOpen={modal.isOpen}
                tipo={modal.tipo}
                titulo={modal.titulo}
                mensaje={modal.mensaje}
                onClose={() => {
                    // Si se cancela una eliminación, limpiamos el ID temporal
                    if (idParaEliminar) setIdParaEliminar(null);
                    setModal({ ...modal, isOpen: false });
                }}
                // Si hay un proceso de eliminación pendiente, inyectamos los botones de acción corporativos
                hijos={idParaEliminar ? (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '15px' }}>
                        <button
                            onClick={() => { setIdParaEliminar(null); setModal({ isOpen: false }); }}
                            style={{ padding: '8px 15px', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={ejecutarEliminarConfirmado}
                            style={{ padding: '8px 15px', background: '#e84118', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Eliminar de Verdad
                        </button>
                    </div>
                ) : null}
            />

            <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '25px' }}>
                <h3 style={{ margin: '0 0 20px 0', color: '#0a3d62' }}>{idEditando ? `✏️ Editando Cliente (ID: ${idEditando})` : '👥 Registrar Nuevo Cliente'}</h3>
                <form onSubmit={manejarEnvio} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="floating-group">
                            <input type="text" placeholder=" " value={dpi} onChange={e => setDpi(e.target.value)} required disabled={idEditando !== null} />
                            <label>DPI (No modificable al editar)</label>
                        </div>
                        <div className="floating-group">
                            <input type="date" value={fechaNacimiento} onChange={e => setFechaNacimiento(e.target.value)} required />
                            <label>Fecha de Nacimiento</label>
                        </div>
                        <div className="floating-group">
                            <input type="text" placeholder=" " value={nombre} onChange={e => setNombre(e.target.value)} required />
                            <label>Nombres</label>
                        </div>
                        <div className="floating-group">
                            <input type="text" placeholder=" " value={apellido} onChange={e => setApellido(e.target.value)} required />
                            <label>Apellidos</label>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                        <div className="floating-group">
                            <input type="text" placeholder=" " value={telefono} onChange={e => setTelefono(e.target.value)} />
                            <label>Teléfono Titular</label>
                        </div>
                        <div className="floating-group">
                            <input type="email" placeholder=" " value={correo} onChange={e => setCorreo(e.target.value)} />
                            <label>Correo Electrónico</label>
                        </div>
                        <div className="floating-group">
                            <input type="text" placeholder=" " value={direccion} onChange={e => setDireccion(e.target.value)} required />
                            <label>Dirección de Residencia</label>
                        </div>
                    </div>

                    {!idEditando && (
                        <>
                            <h4 style={{ margin: '10px 0 5px 0', color: '#3c6382' }}>📞 Contacto Alterno de Referencia</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                                <div className="floating-group">
                                    <input type="text" placeholder=" " value={refNombre} onChange={e => setRefNombre(e.target.value)} />
                                    <label>Nombre completo de Referencia</label>
                                </div>
                                <div className="floating-group">
                                    <input type="text" placeholder=" " value={refTelefono} onChange={e => setRefTelefono(e.target.value)} />
                                    <label>Teléfono de Referencia</label>
                                </div>
                                <div className="floating-group">
                                    <input type="text" placeholder=" " value={refParentesco} onChange={e => setRefParentesco(e.target.value)} />
                                    <label>Parentesco (Ej: Hermano)</label>
                                </div>
                            </div>
                        </>
                    )}

                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                        <button type="submit" disabled={cargando} style={{ backgroundColor: idEditando ? '#f39c12' : '#0a3d62', color: 'white', padding: '12px 24px', cursor: 'pointer', border: 'none', fontWeight: 'bold', borderRadius: '4px', transition: 'background-color 0.2s', display: 'flex', gap: '8px', alignItems: 'center' }}>
                            {cargando && <span className="spinner" />}
                            {idEditando ? 'Actualizar Información' : 'Registrar en Sistema'}
                        </button>
                        {idEditando && (
                            <button type="button" onClick={cancelarEdicion} style={{ backgroundColor: '#7f8c8d', color: 'white', padding: '12px 24px', cursor: 'pointer', border: 'none', fontWeight: 'bold', borderRadius: '4px' }}>
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <h3 style={{ marginBottom: '15px', color: '#0a3d62' }}>📋 Padrón de Clientes Registrados</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                <thead>
                    <tr style={{ backgroundColor: '#0a3d62', color: 'white', textAlign: 'left' }}>
                        <th style={{ padding: '12px' }}>ID</th>
                        <th style={{ padding: '12px' }}>DPI / Identificación</th>
                        <th style={{ padding: '12px' }}>Nombre Completo</th>
                        <th style={{ padding: '12px' }}>Contactos Base</th>
                        <th style={{ padding: '12px' }}>Referencia Relacionada</th>
                        <th style={{ padding: '12px', textAlign: 'center' }}>Acciones Operativas</th>
                    </tr>
                </thead>
                <tbody>
                    {clientes.map(c => {
                        const tieneRef = c.referencias && c.referencias.length > 0;
                        return (
                            <tr key={c.idCliente} style={{ borderBottom: '1px solid #ddd' }}>
                                <td style={{ padding: '12px' }}>{c.idCliente}</td>
                                <td style={{ padding: '12px', fontFamily: 'monospace' }}>{c.dpi}</td>
                                <td style={{ padding: '12px', fontWeight: '500' }}>{c.nombre} {c.apellido}</td>
                                <td style={{ padding: '12px', fontSize: '14px' }}>
                                    📱 {c.telefono || 'N/A'}<br />
                                    ✉️ <small style={{ color: '#555' }}>{c.correoElectronico || 'N/A'}</small>
                                </td>
                                <td style={{ padding: '12px', fontSize: '14px', color: '#2c3e50' }}>
                                    {tieneRef ? (
                                        <span>👤 {c.referencias[0].nombreContacto}<br />📞 <small>{c.referencias[0].telefonoContacto} ({c.referencias[0].parentesco})</small></span>
                                    ) : 'No registra'}
                                </td>
                                <td style={{ padding: '12px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                        <button onClick={() => iniciarEdicion(c)} style={{ backgroundColor: '#f39c12', color: 'white', border: 'none', padding: '6px 12px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>
                                            Editar
                                        </button>
                                        <button onClick={() => solicitarEliminar(c.idCliente)} style={{ backgroundColor: '#e84118', color: 'white', border: 'none', padding: '6px 12px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>
                                            Eliminar
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}