import React, { useState } from 'react';
import './Modal.css';

const AddVaccineModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    vaccineName: '',
    dateAdministered: new Date().toISOString().split('T')[0],
    hasBooster: false,
    booster1Date: '',
    booster2Date: '',
    veterinarian: '',
    notes: ''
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
          <h2>💉 Registrar Vacuna</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Nombre de la Vacuna *</label>
            <input
              type="text"
              name="vaccineName"
              value={formData.vaccineName}
              onChange={handleChange}
              placeholder="Ej: Antirrábica, Parvovirus, Polivalente..."
              required
              className="form-input"
            />
          </div>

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

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="hasBooster"
                checked={formData.hasBooster}
                onChange={handleChange}
              />
              <span>¿Requiere refuerzos?</span>
            </label>
          </div>

          {formData.hasBooster && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label>Fecha 1er Refuerzo</label>
                  <input
                    type="date"
                    name="booster1Date"
                    value={formData.booster1Date}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Fecha 2do Refuerzo</label>
                  <input
                    type="date"
                    name="booster2Date"
                    value={formData.booster2Date}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Veterinario que Aplicó *</label>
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
              placeholder="Reacciones, lote de la vacuna, próxima dosis recomendada..."
              rows="4"
              className="form-input"
            />
          </div>

          <div className="info-box">
            <p>💡 <strong>Importante:</strong> Si registras fechas de refuerzos, se crearán recordatorios automáticos en el calendario para que no olvides aplicarlos a tiempo.</p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Registrar Vacuna
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVaccineModal;

