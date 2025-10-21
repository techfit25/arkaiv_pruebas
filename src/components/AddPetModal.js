import React, { useState } from 'react';
import './AddPetModal.css';

const AddPetModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    species: 'dog',
    breed: '',
    age: '',
    gender: 'male',
    weight: '',
    chip_number: '',
    blood_type: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content add-pet-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🐾 Registra tu Mascota</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="pet-form">
          <div className="form-row">
            <div className="form-group">
              <label>Nombre *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej: Luna"
                required
              />
            </div>

            <div className="form-group">
              <label>Especie *</label>
              <select
                name="species"
                value={formData.species}
                onChange={handleChange}
                className="form-input"
                required
              >
                <option value="dog">🐕 Perro</option>
                <option value="cat">🐱 Gato</option>
                <option value="bird">🦜 Ave</option>
                <option value="rabbit">🐰 Conejo</option>
                <option value="other">🐾 Otro</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Raza</label>
              <input
                type="text"
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej: Golden Retriever"
              />
            </div>

            <div className="form-group">
              <label>Edad (años)</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej: 3"
                min="0"
                step="0.1"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Género *</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="form-input"
                required
              >
                <option value="male">♂ Macho</option>
                <option value="female">♀ Hembra</option>
              </select>
            </div>

            <div className="form-group">
              <label>Peso (kg)</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej: 25"
                min="0"
                step="0.1"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Número de Chip</label>
              <input
                type="text"
                name="chip_number"
                value={formData.chip_number}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej: CHIP123456789"
              />
            </div>

            <div className="form-group">
              <label>Tipo de Sangre</label>
              <input
                type="text"
                name="blood_type"
                value={formData.blood_type}
                onChange={handleChange}
                className="form-input"
                placeholder="Ej: A+"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Registrar Mascota
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPetModal;

