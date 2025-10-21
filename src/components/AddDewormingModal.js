import React, { useState } from 'react';
import './Modal.css';

const AddDewormingModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    productName: '',
    dateAdministered: new Date().toISOString().split('T')[0],
    nextDueDate: '',
    veterinarian: '',
    notes: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Calcular automáticamente la próxima fecha (3 meses después)
    if (name === 'dateAdministered' && value) {
      const date = new Date(value);
      date.setMonth(date.getMonth() + 3);
      setFormData(prev => ({
        ...prev,
        nextDueDate: date.toISOString().split('T')[0]
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🪱 Registrar Desparasitación</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Producto Utilizado *</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="Ej: Drontal, Panacur, Bravecto..."
              required
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fecha de Aplicación *</label>
              <input
                type="date"
                name="dateAdministered"
                value={formData.dateAdministered}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Próxima Desparasitación *</label>
              <input
                type="date"
                name="nextDueDate"
                value={formData.nextDueDate}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="info-box">
            <p>💡 <strong>Recordatorio automático:</strong> La próxima fecha se calculó automáticamente (+3 meses). Se creará un recordatorio en el calendario para avisarte cuando llegue la fecha.</p>
          </div>

          <div className="form-group">
            <label>Veterinario *</label>
            <input
              type="text"
              name="veterinarian"
              value={formData.veterinarian}
              onChange={handleChange}
              placeholder="Nombre del veterinario"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Notas Adicionales</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Tipo de parásitos, reacciones, peso del animal en ese momento..."
              rows="4"
              className="form-input"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Registrar Desparasitación
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDewormingModal;

