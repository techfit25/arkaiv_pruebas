import React, { useState } from 'react';
import './Modal.css';

const AddHealthRecordModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    recordType: 'consultation',
    date: new Date().toISOString().split('T')[0],
    veterinarian: '',
    description: '',
    diagnosis: '',
    treatment: '',
    medications: '',
    cost: '',
    notes: '',
    hasFollowUp: false,
    nextDueDate: ''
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
      <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Registrar Consulta Médica</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Tipo de Registro *</label>
              <select
                name="recordType"
                value={formData.recordType}
                onChange={handleChange}
                required
                className="form-input"
              >
                <option value="consultation">Consulta General</option>
                <option value="treatment">Tratamiento</option>
                <option value="surgery">Cirugía</option>
                <option value="test">Examen/Análisis</option>
                <option value="other">Otro</option>
              </select>
            </div>

            <div className="form-group">
              <label>Fecha *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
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
            <label>Motivo de Consulta *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="¿Por qué llevaste a tu mascota al veterinario?"
              rows="3"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Diagnóstico</label>
            <textarea
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              placeholder="¿Qué diagnosticó el veterinario?"
              rows="3"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Tratamiento Recetado</label>
            <textarea
              name="treatment"
              value={formData.treatment}
              onChange={handleChange}
              placeholder="Tratamiento indicado por el veterinario"
              rows="3"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Medicamentos</label>
            <textarea
              name="medications"
              value={formData.medications}
              onChange={handleChange}
              placeholder="Lista de medicamentos recetados, dosis y frecuencia"
              rows="3"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Costo de la Consulta</label>
            <input
              type="number"
              name="cost"
              value={formData.cost}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Notas Adicionales</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Cualquier otra información relevante..."
              rows="3"
              className="form-input"
            />
          </div>

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="hasFollowUp"
                checked={formData.hasFollowUp}
                onChange={handleChange}
              />
              <span>¿Requiere cita de seguimiento?</span>
            </label>
          </div>

          {formData.hasFollowUp && (
            <div className="form-group">
              <label>Fecha de Seguimiento *</label>
              <input
                type="date"
                name="nextDueDate"
                value={formData.nextDueDate}
                onChange={handleChange}
                required={formData.hasFollowUp}
                className="form-input"
              />
            </div>
          )}

          <div className="info-box">
            <p>💡 <strong>Importante:</strong> Si marcas "Requiere cita de seguimiento", se creará un recordatorio automático en el calendario.</p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Registrar Consulta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddHealthRecordModal;

