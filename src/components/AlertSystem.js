import React from 'react';

const AlertSystem = ({ pet, onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Sistema de Alertas</h3>
        <p>Función próximamente disponible</p>
        <button className="btn-primary" onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
};

export default AlertSystem;

