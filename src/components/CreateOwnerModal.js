import React, { useState, useEffect } from 'react';
import {
  createOwner,
  createPetForOwner,
  getDaycareOwners
} from '../services/daycareService';

const CreateOwnerModal = ({ onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('owner');
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingOwners, setLoadingOwners] = useState(true);
  
  // Form states
  const [ownerForm, setOwnerForm] = useState({
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: ''
  });
  
  const [petForm, setPetForm] = useState({
    owner_id: '',
    name: '',
    species: 'dog',
    breed: '',
    gender: '',
    birth_date: '',
    weight: '',
    has_chip: false,
    chip_number: '',
    auto_assign: true
  });

  const [createdOwner, setCreatedOwner] = useState(null);

  useEffect(() => {
    loadOwners();
  }, []);

  const loadOwners = async () => {
    try {
      setLoadingOwners(true);
      const data = await getDaycareOwners();
      setOwners(data.owners || []);
    } catch (err) {
      console.error('Error loading owners:', err);
    } finally {
      setLoadingOwners(false);
    }
  };

  const handleCreateOwner = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const result = await createOwner(ownerForm);
      
      setCreatedOwner(result);
      
      // Reload owners list
      await loadOwners();
      
      // Pre-select the new owner for pet creation
      setPetForm(prev => ({ ...prev, owner_id: result.user.id }));
      
      // Show success message
      let message = `Dueño "${result.user.first_name || result.user.email}" creado exitosamente.`;
      if (result.email_sent) {
        message += '\n\nSe ha enviado un email con las credenciales de acceso.';
      } else if (result.temp_password) {
        message += `\n\nContraseña temporal: ${result.temp_password}`;
        message += '\n\n⚠️ No se pudo enviar el email. Por favor, comparte estas credenciales manualmente.';
      }
      alert(message);
      
      // Reset form
      setOwnerForm({
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        address: ''
      });
      
      // Switch to pet tab if user wants to add pet
      if (window.confirm('¿Deseas agregar una mascota para este dueño?')) {
        setActiveTab('pet');
      }
      
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePet = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const result = await createPetForOwner(petForm);
      
      alert(`Mascota "${result.pet.name}" creada exitosamente para ${result.pet.owner_name}.`);
      
      // Reset form
      setPetForm({
        owner_id: '',
        name: '',
        species: 'dog',
        breed: '',
        gender: '',
        birth_date: '',
        weight: '',
        has_chip: false,
        chip_number: '',
        auto_assign: true
      });
      
      if (onSuccess) {
        onSuccess();
      }
      
      // Ask if they want to add another pet
      if (!window.confirm('¿Deseas agregar otra mascota?')) {
        onClose();
      }
      
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderOwnerTab = () => (
    <form onSubmit={handleCreateOwner} className="create-form">
      <p className="form-description">
        Crea una cuenta para un nuevo dueño. Se le enviará un email con sus credenciales de acceso.
      </p>

      <div className="form-group">
        <label>Email *</label>
        <input
          type="email"
          value={ownerForm.email}
          onChange={(e) => setOwnerForm({...ownerForm, email: e.target.value})}
          placeholder="correo@ejemplo.com"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Nombre</label>
          <input
            type="text"
            value={ownerForm.first_name}
            onChange={(e) => setOwnerForm({...ownerForm, first_name: e.target.value})}
            placeholder="Nombre"
          />
        </div>
        <div className="form-group">
          <label>Apellido</label>
          <input
            type="text"
            value={ownerForm.last_name}
            onChange={(e) => setOwnerForm({...ownerForm, last_name: e.target.value})}
            placeholder="Apellido"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Teléfono</label>
        <input
          type="tel"
          value={ownerForm.phone}
          onChange={(e) => setOwnerForm({...ownerForm, phone: e.target.value})}
          placeholder="+52 123 456 7890"
        />
      </div>

      <div className="form-group">
        <label>Dirección</label>
        <textarea
          value={ownerForm.address}
          onChange={(e) => setOwnerForm({...ownerForm, address: e.target.value})}
          placeholder="Dirección del dueño"
          rows={2}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creando...' : '👤 Crear Dueño'}
        </button>
      </div>
    </form>
  );

  const renderPetTab = () => (
    <form onSubmit={handleCreatePet} className="create-form">
      <p className="form-description">
        Crea una mascota para un dueño existente. La mascota se asignará automáticamente a tu guardería.
      </p>

      <div className="form-group">
        <label>Seleccionar Dueño *</label>
        {loadingOwners ? (
          <p>Cargando dueños...</p>
        ) : (
          <select
            value={petForm.owner_id}
            onChange={(e) => setPetForm({...petForm, owner_id: e.target.value})}
            required
          >
            <option value="">-- Seleccionar dueño --</option>
            {owners.map(owner => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        )}
        <span className="form-help">
          ¿El dueño no existe? <button type="button" className="link-btn" onClick={() => setActiveTab('owner')}>Crear nuevo dueño</button>
        </span>
      </div>

      <div className="form-group">
        <label>Nombre de la mascota *</label>
        <input
          type="text"
          value={petForm.name}
          onChange={(e) => setPetForm({...petForm, name: e.target.value})}
          placeholder="Ej: Max"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Especie *</label>
          <select
            value={petForm.species}
            onChange={(e) => setPetForm({...petForm, species: e.target.value})}
            required
          >
            <option value="dog">🐕 Perro</option>
            <option value="cat">🐱 Gato</option>
            <option value="bird">🦜 Ave</option>
            <option value="rabbit">🐰 Conejo</option>
            <option value="other">🐾 Otro</option>
          </select>
        </div>
        <div className="form-group">
          <label>Raza</label>
          <input
            type="text"
            value={petForm.breed}
            onChange={(e) => setPetForm({...petForm, breed: e.target.value})}
            placeholder="Ej: Labrador"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Género</label>
          <select
            value={petForm.gender}
            onChange={(e) => setPetForm({...petForm, gender: e.target.value})}
          >
            <option value="">-- Seleccionar --</option>
            <option value="male">♂️ Macho</option>
            <option value="female">♀️ Hembra</option>
          </select>
        </div>
        <div className="form-group">
          <label>Peso (kg)</label>
          <input
            type="number"
            step="0.1"
            min="0"
            value={petForm.weight}
            onChange={(e) => setPetForm({...petForm, weight: e.target.value})}
            placeholder="0.0"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Fecha de nacimiento</label>
        <input
          type="date"
          value={petForm.birth_date}
          onChange={(e) => setPetForm({...petForm, birth_date: e.target.value})}
        />
      </div>

      <div className="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={petForm.has_chip}
            onChange={(e) => setPetForm({...petForm, has_chip: e.target.checked})}
          />
          ¿Tiene chip?
        </label>
      </div>

      {petForm.has_chip && (
        <div className="form-group">
          <label>Número de chip</label>
          <input
            type="text"
            value={petForm.chip_number}
            onChange={(e) => setPetForm({...petForm, chip_number: e.target.value})}
            placeholder="Número del microchip"
          />
        </div>
      )}

      <div className="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={petForm.auto_assign}
            onChange={(e) => setPetForm({...petForm, auto_assign: e.target.checked})}
          />
          Asignar automáticamente a mi guardería
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={loading || !petForm.owner_id}>
          {loading ? 'Creando...' : '🐾 Crear Mascota'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="create-modal-overlay" onClick={onClose}>
      <div className="create-modal" onClick={(e) => e.stopPropagation()}>
        <div className="create-modal-header">
          <h2>➕ Agregar Dueño/Mascota</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="create-tabs">
          <button
            className={`tab-btn ${activeTab === 'owner' ? 'active' : ''}`}
            onClick={() => setActiveTab('owner')}
          >
            👤 Nuevo Dueño
          </button>
          <button
            className={`tab-btn ${activeTab === 'pet' ? 'active' : ''}`}
            onClick={() => setActiveTab('pet')}
          >
            🐾 Nueva Mascota
          </button>
        </div>

        <div className="create-content">
          {activeTab === 'owner' && renderOwnerTab()}
          {activeTab === 'pet' && renderPetTab()}
        </div>
      </div>

      <style>{`
        .create-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .create-modal {
          background: white;
          border-radius: 16px;
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .create-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid #eee;
        }

        .create-modal-header h2 {
          margin: 0;
          font-size: 1.3rem;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #666;
          padding: 5px;
        }

        .create-tabs {
          display: flex;
          border-bottom: 1px solid #eee;
        }

        .tab-btn {
          flex: 1;
          background: none;
          border: none;
          padding: 15px 20px;
          cursor: pointer;
          font-size: 0.95rem;
          color: #666;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }

        .tab-btn.active {
          color: #667eea;
          border-bottom-color: #667eea;
          background: #f8f9ff;
        }

        .create-content {
          padding: 24px;
          overflow-y: auto;
          flex: 1;
        }

        .create-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .form-description {
          color: #666;
          font-size: 0.9rem;
          margin: 0 0 10px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          margin-bottom: 6px;
          font-weight: 500;
          color: #333;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
        }

        .form-group textarea {
          resize: vertical;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .form-help {
          font-size: 0.85rem;
          color: #666;
          margin-top: 5px;
        }

        .link-btn {
          background: none;
          border: none;
          color: #667eea;
          cursor: pointer;
          text-decoration: underline;
          font-size: 0.85rem;
          padding: 0;
        }

        .checkbox-group label {
          flex-direction: row;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }

        .checkbox-group input {
          width: auto;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 10px;
          padding-top: 15px;
          border-top: 1px solid #eee;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          font-size: 1rem;
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: #f0f0f0;
          color: #333;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1rem;
        }

        @media (max-width: 500px) {
          .create-modal {
            max-height: 100vh;
            border-radius: 0;
          }

          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateOwnerModal;
