import React, { useState, useEffect } from 'react';
import {
  getOwnerReservations,
  getAvailableDaycares,
  getDaycareAvailability,
  createOwnerReservation
} from '../services/daycareService';

const MyReservations = ({ onClose, pets = [] }) => {
  const [activeTab, setActiveTab] = useState('reservations');
  const [reservations, setReservations] = useState([]);
  const [daycares, setDaycares] = useState([]);
  const [selectedDaycare, setSelectedDaycare] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // New reservation form
  const [showNewReservation, setShowNewReservation] = useState(false);
  const [reservationForm, setReservationForm] = useState({
    daycare_id: '',
    pet_id: '',
    service_id: '',
    start_date: '',
    end_date: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reservationsData, daycaresData] = await Promise.all([
        getOwnerReservations(),
        getAvailableDaycares()
      ]);
      setReservations(reservationsData.reservations || []);
      setDaycares(daycaresData.daycares || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDaycareAvailability = async (daycareId) => {
    try {
      const data = await getDaycareAvailability(daycareId);
      setAvailability(data);
      setSelectedDaycare(data.daycare);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleCreateReservation = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await createOwnerReservation(reservationForm);
      alert('Reserva creada exitosamente. La guardería la confirmará pronto.');
      await loadData();
      setShowNewReservation(false);
      setReservationForm({
        daycare_id: '',
        pet_id: '',
        service_id: '',
        start_date: '',
        end_date: '',
        notes: ''
      });
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return '#27ae60';
      case 'pending': return '#f39c12';
      case 'cancelled': return '#e74c3c';
      case 'completed': return '#95a5a6';
      default: return '#666';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      cancelled: 'Cancelada',
      completed: 'Completada'
    };
    return labels[status] || status;
  };

  const getSpeciesEmoji = (species) => {
    switch (species) {
      case 'dog': return '🐕';
      case 'cat': return '🐱';
      case 'bird': return '🦜';
      case 'rabbit': return '🐰';
      default: return '🐾';
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const renderReservationsTab = () => (
    <div className="reservations-content">
      <div className="content-header">
        <h3>Mis Reservas</h3>
        <button 
          className="btn-primary"
          onClick={() => {
            setShowNewReservation(true);
            setActiveTab('new');
          }}
        >
          + Nueva Reserva
        </button>
      </div>

      {reservations.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📅</span>
          <h4>No tienes reservas</h4>
          <p>Haz tu primera reserva en una guardería</p>
          <button 
            className="btn-primary"
            onClick={() => {
              setShowNewReservation(true);
              setActiveTab('new');
            }}
          >
            Buscar Guarderías
          </button>
        </div>
      ) : (
        <div className="reservations-list">
          {reservations.map(reservation => (
            <div key={reservation.id} className={`reservation-card ${reservation.status}`}>
              <div className="reservation-header">
                <span className="pet-emoji">{getSpeciesEmoji(reservation.pet_species)}</span>
                <div className="reservation-info">
                  <strong>{reservation.pet_name}</strong>
                  <span className="daycare-name">🏠 {reservation.daycare_name}</span>
                </div>
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(reservation.status) }}
                >
                  {getStatusLabel(reservation.status)}
                </span>
              </div>
              
              <div className="reservation-dates">
                <div className="date-item">
                  <span className="date-label">Entrada</span>
                  <span className="date-value">{formatDate(reservation.start_date)}</span>
                </div>
                <div className="date-arrow">→</div>
                <div className="date-item">
                  <span className="date-label">Salida</span>
                  <span className="date-value">{formatDate(reservation.end_date)}</span>
                </div>
                <div className="date-item">
                  <span className="date-label">Duración</span>
                  <span className="date-value">{reservation.duration_days} días</span>
                </div>
              </div>

              <div className="reservation-footer">
                <span className="service">{reservation.service_name || 'Sin servicio'}</span>
                <span className="price">${parseFloat(reservation.total_price).toFixed(2)}</span>
              </div>

              {reservation.notes && (
                <div className="reservation-notes">
                  <span className="notes-label">Notas:</span> {reservation.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderDaycaresTab = () => (
    <div className="daycares-content">
      <div className="content-header">
        <h3>Guarderías Disponibles</h3>
      </div>

      <div className="daycares-grid">
        {daycares.map(daycare => (
          <div 
            key={daycare.id} 
            className="daycare-card"
            onClick={() => {
              loadDaycareAvailability(daycare.id);
              setReservationForm(prev => ({ ...prev, daycare_id: daycare.id }));
            }}
          >
            <div className="daycare-header">
              <span className="daycare-icon">🏠</span>
              <div className="daycare-info">
                <h4>{daycare.business_name}</h4>
                {daycare.business_address && (
                  <span className="daycare-address">📍 {daycare.business_address}</span>
                )}
              </div>
            </div>

            {daycare.business_description && (
              <p className="daycare-description">{daycare.business_description}</p>
            )}

            <div className="daycare-details">
              {daycare.business_phone && (
                <span>📞 {daycare.business_phone}</span>
              )}
              {daycare.opening_hours && (
                <span>🕐 {daycare.opening_hours}</span>
              )}
            </div>

            {daycare.capacity && (
              <div className="daycare-capacity">
                <span className="capacity-label">Acepta:</span>
                {daycare.capacity.accepts_dogs && <span className="species-tag">🐕 Perros</span>}
                {daycare.capacity.accepts_cats && <span className="species-tag">🐱 Gatos</span>}
                {daycare.capacity.accepts_other && <span className="species-tag">🐰 Otros</span>}
              </div>
            )}

            {daycare.services && daycare.services.length > 0 && (
              <div className="daycare-services">
                <span className="services-label">Servicios desde:</span>
                <span className="price-from">
                  ${Math.min(...daycare.services.map(s => parseFloat(s.price))).toFixed(2)}
                </span>
              </div>
            )}

            <button className="btn-select">
              Ver disponibilidad →
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNewReservationTab = () => (
    <div className="new-reservation-content">
      <div className="content-header">
        <h3>Nueva Reserva</h3>
        <button 
          className="btn-back"
          onClick={() => {
            setShowNewReservation(false);
            setSelectedDaycare(null);
            setAvailability(null);
            setActiveTab('reservations');
          }}
        >
          ← Volver
        </button>
      </div>

      {!selectedDaycare ? (
        <div className="step-content">
          <h4>Paso 1: Selecciona una guardería</h4>
          <div className="daycares-mini-grid">
            {daycares.map(daycare => (
              <button
                key={daycare.id}
                className={`daycare-option ${reservationForm.daycare_id === daycare.id ? 'selected' : ''}`}
                onClick={() => {
                  loadDaycareAvailability(daycare.id);
                  setReservationForm(prev => ({ ...prev, daycare_id: daycare.id }));
                }}
              >
                <span className="option-icon">🏠</span>
                <span className="option-name">{daycare.business_name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleCreateReservation} className="reservation-form">
          <div className="selected-daycare">
            <span className="daycare-badge">🏠 {selectedDaycare.business_name}</span>
            <button 
              type="button" 
              className="btn-change"
              onClick={() => {
                setSelectedDaycare(null);
                setAvailability(null);
              }}
            >
              Cambiar
            </button>
          </div>

          <div className="form-group">
            <label>Mascota *</label>
            <select
              value={reservationForm.pet_id}
              onChange={(e) => setReservationForm({...reservationForm, pet_id: e.target.value})}
              required
            >
              <option value="">-- Seleccionar mascota --</option>
              {pets.map(pet => (
                <option key={pet.id} value={pet.id}>
                  {getSpeciesEmoji(pet.species)} {pet.name}
                </option>
              ))}
            </select>
          </div>

          {availability?.services && availability.services.length > 0 && (
            <div className="form-group">
              <label>Servicio</label>
              <select
                value={reservationForm.service_id}
                onChange={(e) => setReservationForm({...reservationForm, service_id: e.target.value})}
              >
                <option value="">-- Sin servicio específico --</option>
                {availability.services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name} - ${parseFloat(service.price).toFixed(2)} ({service.service_type_display})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Fecha de entrada *</label>
              <input
                type="date"
                value={reservationForm.start_date}
                onChange={(e) => setReservationForm({...reservationForm, start_date: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div className="form-group">
              <label>Fecha de salida *</label>
              <input
                type="date"
                value={reservationForm.end_date}
                onChange={(e) => setReservationForm({...reservationForm, end_date: e.target.value})}
                min={reservationForm.start_date || new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          {availability?.availability && reservationForm.start_date && (
            <div className="availability-preview">
              <h5>Disponibilidad:</h5>
              <div className="availability-days">
                {availability.availability
                  .filter(day => day.date >= reservationForm.start_date && day.date <= (reservationForm.end_date || reservationForm.start_date))
                  .slice(0, 7)
                  .map(day => (
                    <div 
                      key={day.date} 
                      className={`day-chip ${day.is_available ? 'available' : 'full'}`}
                    >
                      <span className="day-date">{new Date(day.date).getDate()}</span>
                      <span className="day-status">{day.is_available ? `${day.available} disp.` : 'Lleno'}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Notas adicionales</label>
            <textarea
              value={reservationForm.notes}
              onChange={(e) => setReservationForm({...reservationForm, notes: e.target.value})}
              placeholder="Instrucciones especiales, dieta, medicamentos..."
              rows={3}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Enviando...' : '📅 Solicitar Reserva'}
            </button>
          </div>

          <p className="form-note">
            La guardería revisará tu solicitud y te confirmará la reserva.
          </p>
        </form>
      )}
    </div>
  );

  return (
    <div className="reservations-modal-overlay" onClick={onClose}>
      <div className="reservations-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📅 Reservas de Guardería</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-tabs">
          <button
            className={`tab-btn ${activeTab === 'reservations' ? 'active' : ''}`}
            onClick={() => setActiveTab('reservations')}
          >
            📋 Mis Reservas
          </button>
          <button
            className={`tab-btn ${activeTab === 'daycares' ? 'active' : ''}`}
            onClick={() => setActiveTab('daycares')}
          >
            🏠 Guarderías
          </button>
          {showNewReservation && (
            <button
              className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`}
              onClick={() => setActiveTab('new')}
            >
              ✨ Nueva
            </button>
          )}
        </div>

        <div className="modal-content">
          {loading && !showNewReservation ? (
            <div className="loading">Cargando...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : (
            <>
              {activeTab === 'reservations' && renderReservationsTab()}
              {activeTab === 'daycares' && renderDaycaresTab()}
              {activeTab === 'new' && renderNewReservationTab()}
            </>
          )}
        </div>
      </div>

      <style>{`
        .reservations-modal-overlay {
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

        .reservations-modal {
          background: white;
          border-radius: 16px;
          width: 100%;
          max-width: 800px;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid #eee;
        }

        .modal-header h2 {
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

        .modal-tabs {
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

        .modal-content {
          padding: 24px;
          overflow-y: auto;
          flex: 1;
        }

        .content-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .content-header h3 {
          margin: 0;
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

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-back {
          background: #f0f0f0;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
        }

        .empty-state {
          text-align: center;
          padding: 40px;
        }

        .empty-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 15px;
        }

        .empty-state h4 {
          margin: 0 0 10px;
        }

        .empty-state p {
          margin: 0 0 20px;
          color: #666;
        }

        .reservations-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .reservation-card {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 16px;
          border-left: 4px solid #667eea;
        }

        .reservation-card.pending {
          border-left-color: #f39c12;
        }

        .reservation-card.confirmed {
          border-left-color: #27ae60;
        }

        .reservation-card.cancelled {
          border-left-color: #e74c3c;
          opacity: 0.7;
        }

        .reservation-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .pet-emoji {
          font-size: 2rem;
        }

        .reservation-info {
          flex: 1;
        }

        .reservation-info strong {
          display: block;
          font-size: 1.1rem;
        }

        .daycare-name {
          font-size: 0.9rem;
          color: #666;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          color: white;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .reservation-dates {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 12px;
          padding: 12px;
          background: white;
          border-radius: 8px;
        }

        .date-item {
          display: flex;
          flex-direction: column;
        }

        .date-label {
          font-size: 0.75rem;
          color: #666;
        }

        .date-value {
          font-weight: 600;
        }

        .date-arrow {
          color: #ccc;
          font-size: 1.2rem;
        }

        .reservation-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .service {
          font-size: 0.9rem;
          color: #666;
        }

        .price {
          font-size: 1.1rem;
          font-weight: 600;
          color: #667eea;
        }

        .reservation-notes {
          margin-top: 10px;
          padding: 10px;
          background: #fff9e6;
          border-radius: 6px;
          font-size: 0.9rem;
        }

        .notes-label {
          font-weight: 500;
        }

        /* Daycares Grid */
        .daycares-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 15px;
        }

        .daycare-card {
          background: white;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .daycare-card:hover {
          border-color: #667eea;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .daycare-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 10px;
        }

        .daycare-icon {
          font-size: 2rem;
        }

        .daycare-info h4 {
          margin: 0;
          font-size: 1.1rem;
        }

        .daycare-address {
          font-size: 0.85rem;
          color: #666;
        }

        .daycare-description {
          font-size: 0.9rem;
          color: #666;
          margin: 10px 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .daycare-details {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 0.85rem;
          color: #666;
          margin-bottom: 10px;
        }

        .daycare-capacity {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: center;
          margin-bottom: 10px;
        }

        .capacity-label {
          font-size: 0.8rem;
          color: #666;
        }

        .species-tag {
          font-size: 0.8rem;
          padding: 2px 8px;
          background: #f0f0f0;
          border-radius: 4px;
        }

        .daycare-services {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .services-label {
          font-size: 0.85rem;
          color: #666;
        }

        .price-from {
          font-weight: 600;
          color: #667eea;
        }

        .btn-select {
          width: 100%;
          padding: 10px;
          background: #f8f9fa;
          border: 1px solid #ddd;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-select:hover {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }

        /* New Reservation Form */
        .step-content h4 {
          margin: 0 0 20px;
          color: #666;
        }

        .daycares-mini-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 10px;
        }

        .daycare-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 15px;
          background: #f8f9fa;
          border: 2px solid transparent;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .daycare-option:hover {
          border-color: #667eea;
        }

        .daycare-option.selected {
          border-color: #667eea;
          background: #f0f4ff;
        }

        .option-icon {
          font-size: 1.5rem;
        }

        .option-name {
          font-size: 0.9rem;
          font-weight: 500;
          text-align: center;
        }

        .reservation-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .selected-daycare {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: #f0f4ff;
          border-radius: 8px;
        }

        .daycare-badge {
          font-weight: 600;
          color: #667eea;
        }

        .btn-change {
          background: none;
          border: none;
          color: #667eea;
          cursor: pointer;
          font-size: 0.9rem;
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

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .availability-preview {
          padding: 15px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .availability-preview h5 {
          margin: 0 0 10px;
        }

        .availability-days {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .day-chip {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 0.8rem;
        }

        .day-chip.available {
          background: #e8f5e9;
          color: #27ae60;
        }

        .day-chip.full {
          background: #ffebee;
          color: #e74c3c;
        }

        .day-date {
          font-weight: 600;
          font-size: 1rem;
        }

        .day-status {
          font-size: 0.7rem;
        }

        .form-actions {
          margin-top: 10px;
        }

        .form-actions .btn-primary {
          width: 100%;
          padding: 14px;
          font-size: 1rem;
        }

        .form-note {
          text-align: center;
          font-size: 0.85rem;
          color: #666;
          margin-top: 10px;
        }

        .loading, .error {
          text-align: center;
          padding: 40px;
        }

        .error {
          color: #e74c3c;
        }

        @media (max-width: 600px) {
          .reservations-modal {
            max-height: 100vh;
            border-radius: 0;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .reservation-dates {
            flex-wrap: wrap;
          }

          .daycares-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default MyReservations;
