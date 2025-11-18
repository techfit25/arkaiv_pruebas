import React, { useState } from 'react';
import './AddPetModal.css';

const AddPetModal = ({ onClose, onSubmit, pet = null }) => {
  const [formData, setFormData] = useState({
    name: pet?.name || '',
    species: pet?.species || 'dog',
    breed: pet?.breed || '',
    birth_date: pet?.birth_date || '',
    gender: pet?.gender || 'male',
    weight: pet?.weight || '',
    chip_number: pet?.chip_number || '',
    blood_type: pet?.blood_type || ''
  });
  
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(pet?.photo_url || null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      // Crear preview de la imagen
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData, photoFile);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content add-pet-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🐾 {pet ? 'Editar Mascota' : 'Registrar Mascota'}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="pet-form">
          {/* Foto de perfil */}
          <div className="form-group photo-upload-section">
            <label>Foto de Perfil</label>
            <div className="photo-upload-container">
              {photoPreview ? (
                <div className="photo-preview">
                  <img src={photoPreview} alt="Vista previa" />
                  <button 
                    type="button" 
                    className="remove-photo-btn"
                    onClick={() => {
                      setPhotoFile(null);
                      setPhotoPreview(null);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="photo-placeholder">
                  <span className="photo-icon">📷</span>
                  <span className="photo-text">Agregar foto</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="photo-input"
                id="photo-input"
              />
              <label htmlFor="photo-input" className="photo-input-label">
                {photoPreview ? 'Cambiar foto' : 'Seleccionar foto'}
              </label>
            </div>
          </div>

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
              <label>Fecha de Nacimiento</label>
              <input
                type="date"
                name="birth_date"
                value={formData.birth_date}
                onChange={handleChange}
                className="form-input"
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
              {pet ? 'Guardar Cambios' : 'Registrar Mascota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPetModal;

