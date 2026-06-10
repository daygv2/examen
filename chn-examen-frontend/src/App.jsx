import React, { useState } from 'react';
import Clientes from './components/Clientes';
import Solicitudes from './components/Solicitudes';
import Pagos from './components/Pagos';

export default function App() {
  // Estado para controlar qué pestaña está activa (persiste en localStorage al recargar)
  const [pestanaActiva, setPestanaActiva] = useState(() => {
    return localStorage.getItem('activeTab') || 'clientes';
  });

  const cambiarPestana = (pestana) => {
    setPestanaActiva(pestana);
    localStorage.setItem('activeTab', pestana);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f5f6fa', color: '#2f3640', fontFamily: 'sans-serif' }}>

      {/* Encabezado Institucional del CHN */}
      <header style={{ backgroundColor: '#0a3d62', color: 'white', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', letterSpacing: '0.5px' }}>El Crédito Hipotecario Nacional</h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#dcdde1', opacity: 0.8 }}>Examen: sistema web unificado de gestión de cartera de préstamos</p>
        </div>
        <div style={{ textAlign: 'right', fontSize: '14px', fontWeight: 'bold', backgroundColor: '#3c6382', padding: '8px 15px', borderRadius: '4px' }}>
          💼 Rol: Analista Programador
        </div>
      </header>

      {/* Barra de Navegación por Pestañas */}
      <nav style={{ backgroundColor: '#fff', display: 'flex', padding: '0 40px', borderBottom: '2px solid #dcdde1', alignItems: 'center' }}>
        <button
          onClick={() => cambiarPestana('clientes')}
          style={{
            padding: '15px 25px', background: 'none', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s',
            color: pestanaActiva === 'clientes' ? '#0a3d62' : '#7f8c8d',
            borderBottom: pestanaActiva === 'clientes' ? '4px solid #0a3d62' : '4px solid transparent'
          }}
        >
          👥 Gestión de Clientes
        </button>
        <div style={{ height: '24px', width: '2px', backgroundColor: '#0a3d62', opacity: 0.3 }} />
        <button
          onClick={() => cambiarPestana('solicitudes')}
          style={{
            padding: '15px 25px', background: 'none', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s',
            color: pestanaActiva === 'solicitudes' ? '#0a3d62' : '#7f8c8d',
            borderBottom: pestanaActiva === 'solicitudes' ? '4px solid #0a3d62' : '4px solid transparent'
          }}
        >
          📩 Solicitudes de Crédito
        </button>
        <div style={{ height: '24px', width: '2px', backgroundColor: '#0a3d62', opacity: 0.3 }} />
        <button
          onClick={() => cambiarPestana('pagos')}
          style={{
            padding: '15px 25px', background: 'none', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s',
            color: pestanaActiva === 'pagos' ? '#0a3d62' : '#7f8c8d',
            borderBottom: pestanaActiva === 'pagos' ? '4px solid #0a3d62' : '4px solid transparent'
          }}
        >
          💰 Control de Pagos & Caja
        </button>
      </nav>

      {/* Contenedor del Cuerpo de las Pantallas */}
      <main style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', flex: 1, width: '100%', boxSizing: 'border-box' }}>
        {pestanaActiva === 'clientes' && <Clientes />}
        {pestanaActiva === 'solicitudes' && <Solicitudes />}
        {pestanaActiva === 'pagos' && <Pagos />}
      </main>

      {/* Footer corporativo */}
      <footer style={{ backgroundColor: '#0a3d62', color: '#dcdde1', padding: '20px 40px', borderTop: '4px solid #3c6382', fontSize: '13px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <strong>El Crédito Hipotecario Nacional de Guatemala</strong>
            <p style={{ margin: '4px 0 0 0', opacity: 0.8, fontSize: '12px' }}>Examen para plaza de analista: Mario García</p>
          </div>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            <span>Versión de la Plataforma: <strong>v1.0.0-Examen</strong></span>
          </div>
        </div>
      </footer>

    </div>
  );
}