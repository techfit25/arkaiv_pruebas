import React, { useState } from 'react';
import './Modal.css';

const AddEmergencyContactModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    relationship: '',
    isPrimary: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📞 Agregar Contacto de Emergencia</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Nombre Completo *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Juan Pérez"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Teléfono *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Ej: +52 555 123 4567"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Relación *</label>
            <select
              name="relationship"
              value={formData.relationship}
              onChange={handleChange}
              required
              className="form-input"
            >
              <option value="">Seleccionar...</option>
              <option value="owner">Dueño Principal</option>
              <option value="family">Familiar</option>
              <option value="friend">Amigo/a</option>
              <option value="neighbor">Vecino/a</option>
              <option value="petsitter">Cuidador de Mascotas</option>
              <option value="veterinarian">Veterinario</option>
              <option value="other">Otro</option>
            </select>
          </div>

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isPrimary"
                checked={formData.isPrimary}
                onChange={handleChange}
              />
              <span>¿Es contacto principal?</span>
            </label>
          </div>

          <div className="info-box">
            <p>💡 <strong>Importante:</strong> El contacto principal será el primero en ser contactado en caso de emergencia. Este contacto aparecerá en el QR de emergencia de {pet.name}.</p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Agregar Contacto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmergencyContactModal;





