import React, { useState } from 'react';
import './Modal.css';

const AddFeedingModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    foodType: '',
    brand: '',
    quantity: '',
    frequency: '',
    specialNotes: ''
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
          <h2>🍖 Agregar Información de Alimentación</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Tipo de Alimento *</label>
            <select
              name="foodType"
              value={formData.foodType}
              onChange={handleChange}
              required
              className="form-input"
            >
              <option value="">Seleccionar...</option>
              <option value="dry_food">Alimento Seco (Croquetas)</option>
              <option value="wet_food">Alimento Húmedo (Latas/Sobres)</option>
              <option value="raw_diet">Dieta BARF/Cruda</option>
              <option value="homemade">Comida Casera</option>
              <option value="mixed">Mixta</option>
              <option value="prescription">Dieta Prescrita</option>
              <option value="other">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label>Marca</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              placeholder="Ej: Royal Canin, Pro Plan, etc."
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Cantidad por Porción *</label>
              <input
                type="text"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="Ej: 150g, 1 taza, etc."
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Frecuencia *</label>
              <select
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
                required
                className="form-input"
              >
                <option value="">Seleccionar...</option>
                <option value="once_daily">1 vez al día</option>
                <option value="twice_daily">2 veces al día</option>
                <option value="three_times_daily">3 veces al día</option>
                <option value="free_feeding">Libre acceso</option>
                <option value="other">Otra</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Notas Especiales</label>
            <textarea
              name="specialNotes"
              value={formData.specialNotes}
              onChange={handleChange}
              placeholder="Ej: Dieta baja en grasas, alergia a pollo, suplementos adicionales, horarios específicos, etc."
              rows="4"
              className="form-input"
            />
          </div>

          <div className="info-box">
            <p>💡 <strong>Consejo:</strong> Incluye información sobre suplementos, horarios específicos o restricciones dietéticas importantes.</p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Guardar Alimentación
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFeedingModal;

