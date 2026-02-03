import React, { useState, useEffect } from 'react';
import {
  getDaycareServices,
  createDaycareService,
  updateDaycareService,
  deleteDaycareService,
  getDaycareCapacity,
  updateDaycareCapacity
} from '../services/daycareService';

const DaycareSettings = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useState([]);
  const [capacity, setCapacity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    service_type: 'full_day',
    price: '',
    description: '',
    is_active: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [servicesData, capacityData] = await Promise.all([
        getDaycareServices(),
        getDaycareCapacity()
      ]);
      setServices(servicesData.services || []);
      setCapacity(capacityData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingService) {
        await updateDaycareService(editingService.id, serviceForm);
      } else {
        await createDaycareService(serviceForm);
      }
      await loadData();
      resetServiceForm();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('¿Estás seguro de eliminar este servicio?')) {
      try {
        await deleteDaycareService(serviceId);
        await loadData();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      service_type: service.service_type,
      price: service.price,
      description: service.description || '',
      is_active: service.is_active
    });
    setShowServiceForm(true);
  };

  const resetServiceForm = () => {
    setServiceForm({
      name: '',
      service_type: 'full_day',
      price: '',
      description: '',
      is_active: true
    });
    setEditingService(null);
    setShowServiceForm(false);
  };

  const handleCapacitySubmit = async (e) => {
    e.preventDefault();
    try {
      await updateDaycareCapacity(capacity);
      alert('Capacidad actualizada correctamente');
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const getServiceTypeLabel = (type) => {
    const labels = {
      hour: 'Por hora',
      half_day: 'Medio día',
      full_day: 'Día completo',
      week: 'Semana'
    };
    return labels[type] || type;
  };

  const renderServicesTab = () => (
    <div className="settings-tab-content">
      <div className="settings-header">
        <h3>Mis Servicios</h3>
        <button 
          className="btn-primary"
          onClick={() => setShowServiceForm(true)}
        >
          + Agregar Servicio
        </button>
      </div>

      {showServiceForm && (
        <div className="service-form-container">
          <form onSubmit={handleServiceSubmit} className="service-form">
            <h4>{editingService ? 'Editar Servicio' : 'Nuevo Servicio'}</h4>
            
            <div className="form-group">
              <label>Nombre del servicio</label>
              <input
                type="text"
                value={serviceForm.name}
                onChange={(e) => setServiceForm({...serviceForm, name: e.target.value})}
                placeholder="Ej: Estancia completa"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Tipo de servicio</label>
                <select
                  value={serviceForm.service_type}
                  onChange={(e) => setServiceForm({...serviceForm, service_type: e.target.value})}
                >
                  <option value="hour">Por hora</option>
                  <option value="half_day">Medio día</option>
                  <option value="full_day">Día completo</option>
                  <option value="week">Semana</option>
                </select>
              </div>

              <div className="form-group">
                <label>Precio ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={serviceForm.price}
                  onChange={(e) => setServiceForm({...serviceForm, price: e.target.value})}
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Descripción (opcional)</label>
              <textarea
                value={serviceForm.description}
                onChange={(e) => setServiceForm({...serviceForm, description: e.target.value})}
                placeholder="Describe qué incluye este servicio..."
                rows={3}
              />
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={serviceForm.is_active}
                  onChange={(e) => setServiceForm({...serviceForm, is_active: e.target.checked})}
                />
                Servicio activo
              </label>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={resetServiceForm}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary">
                {editingService ? 'Guardar Cambios' : 'Crear Servicio'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="services-list">
        {services.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📋</span>
            <h4>No tienes servicios configurados</h4>
            <p>Agrega servicios para que los dueños puedan hacer reservas.</p>
          </div>
        ) : (
          services.map(service => (
            <div key={service.id} className={`service-card ${!service.is_active ? 'inactive' : ''}`}>
              <div className="service-info">
                <div className="service-header">
                  <h4>{service.name}</h4>
                  {!service.is_active && <span className="status-badge inactive">Inactivo</span>}
                </div>
                <span className="service-type">{getServiceTypeLabel(service.service_type)}</span>
                {service.description && <p className="service-description">{service.description}</p>}
              </div>
              <div className="service-price">
                <span className="price">${parseFloat(service.price).toFixed(2)}</span>
              </div>
              <div className="service-actions">
                <button 
                  className="btn-icon" 
                  onClick={() => handleEditService(service)}
                  title="Editar"
                >
                  ✏️
                </button>
                <button 
                  className="btn-icon danger" 
                  onClick={() => handleDeleteService(service.id)}
                  title="Eliminar"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderCapacityTab = () => (
    <div className="settings-tab-content">
      <div className="settings-header">
        <h3>Capacidad y Configuración</h3>
      </div>

      {capacity && (
        <form onSubmit={handleCapacitySubmit} className="capacity-form">
          <div className="form-group">
            <label>Capacidad máxima (mascotas por día)</label>
            <input
              type="number"
              min="1"
              max="100"
              value={capacity.max_capacity}
              onChange={(e) => setCapacity({...capacity, max_capacity: parseInt(e.target.value)})}
            />
            <span className="form-help">Número máximo de mascotas que puedes recibir por día</span>
          </div>

          <div className="form-section">
            <h4>Especies aceptadas</h4>
            <div className="species-options">
              <label className="species-option">
                <input
                  type="checkbox"
                  checked={capacity.accepts_dogs}
                  onChange={(e) => setCapacity({...capacity, accepts_dogs: e.target.checked})}
                />
                <span className="species-icon">🐕</span>
                <span>Perros</span>
              </label>

              <label className="species-option">
                <input
                  type="checkbox"
                  checked={capacity.accepts_cats}
                  onChange={(e) => setCapacity({...capacity, accepts_cats: e.target.checked})}
                />
                <span className="species-icon">🐱</span>
                <span>Gatos</span>
              </label>

              <label className="species-option">
                <input
                  type="checkbox"
                  checked={capacity.accepts_other}
                  onChange={(e) => setCapacity({...capacity, accepts_other: e.target.checked})}
                />
                <span className="species-icon">🐰</span>
                <span>Otras especies</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Guardar Configuración
            </button>
          </div>
        </form>
      )}
    </div>
  );

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <h2>⚙️ Configuración de Guardería</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="settings-tabs">
          <button
            className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            💰 Servicios y Precios
          </button>
          <button
            className={`tab-btn ${activeTab === 'capacity' ? 'active' : ''}`}
            onClick={() => setActiveTab('capacity')}
          >
            📊 Capacidad
          </button>
        </div>

        <div className="settings-content">
          {loading ? (
            <div className="loading">Cargando...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : (
            <>
              {activeTab === 'services' && renderServicesTab()}
              {activeTab === 'capacity' && renderCapacityTab()}
            </>
          )}
        </div>
      </div>

      <style>{`
        .settings-modal-overlay {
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

        .settings-modal {
          background: white;
          border-radius: 16px;
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .settings-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid #eee;
        }

        .settings-modal-header h2 {
          margin: 0;
          font-size: 1.4rem;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #666;
          padding: 5px;
        }

        .settings-tabs {
          display: flex;
          border-bottom: 1px solid #eee;
          padding: 0 24px;
        }

        .tab-btn {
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
        }

        .settings-content {
          padding: 24px;
          overflow-y: auto;
          flex: 1;
        }

        .settings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .settings-header h3 {
          margin: 0;
        }

        .service-form-container {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
        }

        .service-form h4 {
          margin: 0 0 15px;
        }

        .form-group {
          margin-bottom: 15px;
        }

        .form-group label {
          display: block;
          margin-bottom: 6px;
          font-weight: 500;
          color: #333;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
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

        .checkbox-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .checkbox-group input {
          width: auto;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 20px;
        }

        .form-help {
          display: block;
          font-size: 0.85rem;
          color: #666;
          margin-top: 5px;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
        }

        .btn-secondary {
          background: #f0f0f0;
          color: #333;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
        }

        .services-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .service-card {
          display: flex;
          align-items: center;
          background: white;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 16px;
          gap: 15px;
        }

        .service-card.inactive {
          opacity: 0.6;
          background: #f9f9f9;
        }

        .service-info {
          flex: 1;
        }

        .service-header {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .service-header h4 {
          margin: 0;
        }

        .service-type {
          font-size: 0.85rem;
          color: #666;
          background: #f0f0f0;
          padding: 3px 8px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 5px;
        }

        .service-description {
          margin: 8px 0 0;
          font-size: 0.9rem;
          color: #666;
        }

        .service-price {
          text-align: right;
        }

        .service-price .price {
          font-size: 1.3rem;
          font-weight: 600;
          color: #667eea;
        }

        .service-actions {
          display: flex;
          gap: 8px;
        }

        .btn-icon {
          background: #f0f0f0;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1rem;
        }

        .btn-icon.danger:hover {
          background: #fee;
        }

        .status-badge {
          font-size: 0.75rem;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .status-badge.inactive {
          background: #f0f0f0;
          color: #666;
        }

        .empty-state {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        .empty-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 15px;
        }

        .capacity-form {
          max-width: 500px;
        }

        .form-section {
          margin: 25px 0;
        }

        .form-section h4 {
          margin: 0 0 15px;
          color: #333;
        }

        .species-options {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
        }

        .species-option {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
          background: #f8f9fa;
          border-radius: 10px;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s;
        }

        .species-option:has(input:checked) {
          border-color: #667eea;
          background: #f0f4ff;
        }

        .species-option input {
          display: none;
        }

        .species-icon {
          font-size: 1.5rem;
        }

        .loading, .error {
          text-align: center;
          padding: 40px;
        }

        .error {
          color: #e74c3c;
        }

        @media (max-width: 600px) {
          .settings-modal {
            max-height: 100vh;
            border-radius: 0;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .service-card {
            flex-direction: column;
            align-items: flex-start;
          }

          .service-price {
            text-align: left;
          }

          .service-actions {
            width: 100%;
            justify-content: flex-end;
          }
        }
      `}</style>
    </div>
  );
};

export default DaycareSettings;
