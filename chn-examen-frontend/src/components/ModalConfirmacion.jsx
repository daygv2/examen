import React from 'react';

export default function ModalConfirmacion({ isOpen, onClose, tipo, titulo, mensaje, hijos }) {
    if (!isOpen) return null;

    // Colores corporativos según el tipo de alerta
    const colorCabecera =
        tipo === 'exito' ? '#4cd137' :
            tipo === 'info' ? '#3c6382' :
                tipo === 'alerta' ? '#e84118' : '#0a3d62';

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)', display: 'flex',
            justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white', borderRadius: '8px', width: '90%', maxWidth: '450px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.3)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out'
            }}>
                {/* Barra superior */}
                <div style={{ backgroundColor: colorCabecera, padding: '15px 20px', color: 'white', fontWeight: 'bold', fontSize: '16px' }}>
                    {titulo}
                </div>

                {/* Contenido */}
                <div style={{ padding: '20px', color: '#2c3e50', fontSize: '14px', lineHeight: '1.5' }}>
                    {mensaje}
                    {hijos}
                </div>

                {/* Botón de cierre básico (si no tiene acciones personalizadas) */}
                {!hijos && (
                    <div style={{ padding: '15px 20px', borderTop: '1px solid #f1f2f6', textAlign: 'right' }}>
                        <button
                            onClick={onClose}
                            style={{ backgroundColor: colorCabecera, color: 'white', border: 'none', padding: '8px 18px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Entendido
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}