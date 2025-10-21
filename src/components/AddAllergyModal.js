import React, { useState } from 'react';
import './Modal.css';

const AddAllergyModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    severity: 'mild',
    discoveredDate: new Date().toISOString().split('T')[0]
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
          <h2>⚠️ Registrar Alergia</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Nombre de la Alergia *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Pollo, Polen, Polvo, Penicilina, etc."
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Severidad *</label>
            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
              required
              className="form-input"
            >
              <option value="mild">Leve - Síntomas menores</option>
              <option value="moderate">Moderada - Requiere atención</option>
              <option value="severe">Severa - Emergencia médica</option>
            </select>
          </div>

          <div className="severity-info">
            {formData.severity === 'mild' && (
              <div className="info-box mild">
                <p>🟢 <strong>Leve:</strong> Síntomas como picazón, enrojecimiento leve, estornudos ocasionales.</p>
              </div>
            )}
            {formData.severity === 'moderate' && (
              <div className="info-box moderate">
                <p>🟡 <strong>Moderada:</strong> Síntomas como vómitos, diarrea, picazón intensa, pérdida de apetito.</p>
              </div>
            )}
            {formData.severity === 'severe' && (
              <div className="info-box severe">
                <p>🔴 <strong>Severa:</strong> Reacción anafiláctica, dificultad respiratoria, colapso. ¡EMERGENCIA!</p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Fecha de Descubrimiento *</label>
            <input
              type="date"
              name="discoveredDate"
              value={formData.discoveredDate}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Descripción y Síntomas</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe los síntomas observados, cómo se descubrió la alergia, tratamiento recomendado, etc."
              rows="5"
              className="form-input"
            />
          </div>

          <div className="info-box">
            <p>💡 <strong>Importante:</strong> Esta información será visible en el código QR de emergencia de {pet.name}.</p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Registrar Alergia
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAllergyModal;

