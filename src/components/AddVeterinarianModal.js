import React, { useState } from 'react';
import './Modal.css';

const AddVeterinarianModal = ({ pet, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    clinic: '',
    phone: '',
    email: '',
    address: '',
    specialty: '',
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
          <h2>👨‍⚕️ Agregar Veterinario</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Nombre del Veterinario *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Dr. Juan Pérez"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Clínica/Hospital</label>
            <input
              type="text"
              name="clinic"
              value={formData.clinic}
              onChange={handleChange}
              placeholder="Clínica Veterinaria San Francisco"
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Teléfono *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+56 9 1234 5678"
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="veterinario@ejemplo.com"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Dirección</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Av. Principal 123, Santiago"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Especialidad</label>
            <select
              name="specialty"
              value={formData.specialty}
              onChange={handleChange}
              className="form-input"
            >
              <option value="">Seleccionar...</option>
              <option value="general">Medicina General</option>
              <option value="surgery">Cirugía</option>
              <option value="dentistry">Odontología</option>
              <option value="dermatology">Dermatología</option>
              <option value="cardiology">Cardiología</option>
              <option value="ophthalmology">Oftalmología</option>
              <option value="neurology">Neurología</option>
              <option value="oncology">Oncología</option>
              <option value="emergency">Emergencias</option>
              <option value="other">Otra</option>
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
              <span>Marcar como veterinario principal de {pet.name}</span>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Guardar Veterinario
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVeterinarianModal;

