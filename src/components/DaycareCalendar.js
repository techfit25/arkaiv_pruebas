import React, { useState, useEffect } from 'react';
import {
  getDaycareCalendar,
  getDaycareReservations,
  updateDaycareReservation,
  getDaycarePets,
  getDaycareServices,
  createDaycareReservation
} from '../services/daycareService';

const DaycareCalendar = ({ onClose }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [maxCapacity, setMaxCapacity] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Para crear nuevas reservas
  const [showNewReservation, setShowNewReservation] = useState(false);
  const [assignedPets, setAssignedPets] = useState([]);
  const [services, setServices] = useState([]);
  const [newReservationForm, setNewReservationForm] = useState({
    pet_id: '',
    service_id: '',
    start_date: '',
    end_date: '',
    total_price: '',
    notes: ''
  });

  useEffect(() => {
    loadCalendar();
    loadPetsAndServices();
  }, [currentDate]);

  const loadPetsAndServices = async () => {
    try {
      const [petsData, servicesData] = await Promise.all([
        getDaycarePets({ status: 'active' }),
        getDaycareServices().catch(() => ({ services: [] }))
      ]);
      setAssignedPets(petsData.pets || []);
      setServices(servicesData.services || []);
    } catch (err) {
      console.error('Error loading pets/services:', err);
    }
  };

  const loadCalendar = async () => {
    try {
      setLoading(true);
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const data = await getDaycareCalendar(
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      );
      
      setCalendarData(data.calendar || []);
      setReservations(data.reservations || []);
      setMaxCapacity(data.max_capacity || 10);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day) => {
    setSelectedDay(day);
    setSelectedReservation(null);
  };

  const handleReservationAction = async (reservationId, action) => {
    try {
      await updateDaycareReservation(reservationId, { status: action });
      await loadCalendar();
      if (selectedDay) {
        const updatedDay = calendarData.find(d => d.date === selectedDay.date);
        setSelectedDay(updatedDay);
      }
      alert(`Reserva ${action === 'confirmed' ? 'confirmada' : action === 'cancelled' ? 'cancelada' : 'actualizada'} correctamente`);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleCreateReservation = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await createDaycareReservation(newReservationForm);
      await loadCalendar();
      setShowNewReservation(false);
      setNewReservationForm({
        pet_id: '',
        service_id: '',
        start_date: '',
        end_date: '',
        total_price: '',
        notes: ''
      });
      alert('Reserva creada exitosamente');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNewReservation = (date = null) => {
    if (date) {
      setNewReservationForm(prev => ({
        ...prev,
        start_date: date,
        end_date: date
      }));
    }
    setShowNewReservation(true);
  };

  const calculatePrice = () => {
    if (!newReservationForm.service_id || !newReservationForm.start_date || !newReservationForm.end_date) return;
    
    const service = services.find(s => s.id === parseInt(newReservationForm.service_id));
    if (!service) return;
    
    const start = new Date(newReservationForm.start_date);
    const end = new Date(newReservationForm.end_date);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    
    let price = 0;
    if (service.service_type === 'full_day') {
      price = parseFloat(service.price) * days;
    } else if (service.service_type === 'week') {
      price = parseFloat(service.price) * (days / 7);
    } else {
      price = parseFloat(service.price);
    }
    
    setNewReservationForm(prev => ({
      ...prev,
      total_price: price.toFixed(2)
    }));
  };

  const getMonthName = (date) => {
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days = [];
    const startDayOfWeek = firstDay.getDay();
    
    // Días vacíos antes del primer día
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Días del mes
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayData = calendarData.find(d => d.date === dateStr);
      days.push({
        day,
        date: dateStr,
        ...dayData
      });
    }
    
    return days;
  };

  const getOccupancyClass = (day) => {
    if (!day || day.available === undefined) return '';
    const ratio = day.occupied / maxCapacity;
    if (ratio >= 1) return 'full';
    if (ratio >= 0.7) return 'high';
    if (ratio >= 0.4) return 'medium';
    return 'low';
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

  const renderCalendar = () => {
    const days = getDaysInMonth();
    const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    return (
      <div className="calendar-grid">
        <div className="calendar-header">
          <button onClick={handlePrevMonth} className="nav-btn">◀</button>
          <h3>{getMonthName(currentDate)}</h3>
          <button onClick={handleNextMonth} className="nav-btn">▶</button>
        </div>

        <div className="weekdays">
          {weekDays.map(day => (
            <div key={day} className="weekday">{day}</div>
          ))}
        </div>

        <div className="days-grid">
          {days.map((day, idx) => (
            <div
              key={idx}
              className={`day-cell ${day ? 'has-day' : ''} ${day ? getOccupancyClass(day) : ''} ${selectedDay?.date === day?.date ? 'selected' : ''}`}
              onClick={() => day && handleDayClick(day)}
            >
              {day && (
                <>
                  <span className="day-number">{day.day}</span>
                  {day.occupied !== undefined && (
                    <div className="occupancy-indicator">
                      <span className="occupied">{day.occupied}/{maxCapacity}</span>
                    </div>
                  )}
                  {day.reservations && day.reservations.length > 0 && (
                    <div className="day-pets">
                      {day.reservations.slice(0, 3).map((r, i) => (
                        <span key={i} className="pet-dot" title={r.pet_name}>
                          {getSpeciesEmoji(r.pet_species)}
                        </span>
                      ))}
                      {day.reservations.length > 3 && (
                        <span className="more-pets">+{day.reservations.length - 3}</span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        <div className="calendar-legend">
          <div className="legend-item">
            <span className="legend-color low"></span>
            <span>Baja ocupación</span>
          </div>
          <div className="legend-item">
            <span className="legend-color medium"></span>
            <span>Media</span>
          </div>
          <div className="legend-item">
            <span className="legend-color high"></span>
            <span>Alta</span>
          </div>
          <div className="legend-item">
            <span className="legend-color full"></span>
            <span>Completo</span>
          </div>
        </div>
      </div>
    );
  };

  const renderNewReservationForm = () => {
    if (!showNewReservation) return null;

    return (
      <div className="new-reservation-modal" onClick={() => setShowNewReservation(false)}>
        <div className="new-reservation-content" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={() => setShowNewReservation(false)}>✕</button>
          
          <h3>➕ Nueva Reserva</h3>
          <p className="form-subtitle">Agenda una mascota en tu calendario</p>
          
          <form onSubmit={handleCreateReservation}>
            <div className="form-group">
              <label>Mascota *</label>
              <select
                value={newReservationForm.pet_id}
                onChange={(e) => setNewReservationForm({...newReservationForm, pet_id: e.target.value})}
                required
              >
                <option value="">-- Seleccionar mascota --</option>
                {assignedPets.map(item => (
                  <option key={item.pet.id} value={item.pet.id}>
                    {getSpeciesEmoji(item.pet.species)} {item.pet.name} ({item.owner.name})
                  </option>
                ))}
              </select>
              {assignedPets.length === 0 && (
                <span className="form-help warning">No tienes mascotas asignadas. Crea un dueño/mascota primero.</span>
              )}
            </div>

            <div className="form-group">
              <label>Servicio</label>
              <select
                value={newReservationForm.service_id}
                onChange={(e) => {
                  setNewReservationForm({...newReservationForm, service_id: e.target.value});
                  setTimeout(calculatePrice, 100);
                }}
              >
                <option value="">-- Sin servicio específico --</option>
                {services.filter(s => s.is_active).map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name} - ${parseFloat(service.price).toFixed(2)} ({service.service_type_display})
                  </option>
                ))}
              </select>
              {services.length === 0 && (
                <span className="form-help">Configura servicios en Ajustes para establecer precios</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Fecha inicio *</label>
                <input
                  type="date"
                  value={newReservationForm.start_date}
                  onChange={(e) => {
                    setNewReservationForm({...newReservationForm, start_date: e.target.value});
                    setTimeout(calculatePrice, 100);
                  }}
                  required
                />
              </div>
              <div className="form-group">
                <label>Fecha fin *</label>
                <input
                  type="date"
                  value={newReservationForm.end_date}
                  onChange={(e) => {
                    setNewReservationForm({...newReservationForm, end_date: e.target.value});
                    setTimeout(calculatePrice, 100);
                  }}
                  min={newReservationForm.start_date}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Precio total ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newReservationForm.total_price}
                onChange={(e) => setNewReservationForm({...newReservationForm, total_price: e.target.value})}
                placeholder="0.00"
              />
            </div>

            <div className="form-group">
              <label>Notas</label>
              <textarea
                value={newReservationForm.notes}
                onChange={(e) => setNewReservationForm({...newReservationForm, notes: e.target.value})}
                placeholder="Instrucciones especiales, dieta, medicamentos..."
                rows={3}
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowNewReservation(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary" disabled={loading || !newReservationForm.pet_id}>
                {loading ? 'Creando...' : '📅 Crear Reserva'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderDayDetail = () => {
    if (!selectedDay) return null;

    const dayReservations = reservations.filter(r => {
      const rStart = new Date(r.start_date);
      const rEnd = new Date(r.end_date);
      const selected = new Date(selectedDay.date);
      return rStart <= selected && rEnd >= selected;
    });

    const isFutureOrToday = new Date(selectedDay.date) >= new Date(new Date().toDateString());

    return (
      <div className="day-detail">
        <div className="day-detail-header">
          <h3>
            {new Date(selectedDay.date).toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'long'
            })}
          </h3>
          <span className="occupancy-badge">
            {selectedDay.occupied || 0}/{maxCapacity} mascotas
          </span>
        </div>

        {isFutureOrToday && (selectedDay.available > 0 || selectedDay.available === undefined) && (
          <button 
            className="btn-add-reservation"
            onClick={() => handleOpenNewReservation(selectedDay.date)}
          >
            ➕ Agregar Mascota
          </button>
        )}

        {dayReservations.length === 0 ? (
          <div className="empty-day">
            <span className="empty-icon">📅</span>
            <p>No hay reservas para este día</p>
          </div>
        ) : (
          <div className="reservations-list">
            {dayReservations.map(reservation => (
              <div
                key={reservation.id}
                className={`reservation-card ${reservation.status}`}
                onClick={() => setSelectedReservation(reservation)}
              >
                <div className="reservation-pet">
                  <span className="pet-emoji">{getSpeciesEmoji(reservation.pet_species)}</span>
                  <div className="pet-info">
                    <strong>{reservation.pet_name}</strong>
                    <span className="owner-name">{reservation.owner_name}</span>
                  </div>
                </div>
                <div className="reservation-details">
                  <span className="service">{reservation.service_name || 'Sin servicio'}</span>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(reservation.status) }}
                  >
                    {getStatusLabel(reservation.status)}
                  </span>
                </div>
                {reservation.status === 'pending' && (
                  <div className="reservation-actions">
                    <button
                      className="btn-confirm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReservationAction(reservation.id, 'confirmed');
                      }}
                    >
                      ✓ Confirmar
                    </button>
                    <button
                      className="btn-cancel"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReservationAction(reservation.id, 'cancelled');
                      }}
                    >
                      ✕ Rechazar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderReservationDetail = () => {
    if (!selectedReservation) return null;

    return (
      <div className="reservation-modal" onClick={() => setSelectedReservation(null)}>
        <div className="reservation-modal-content" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={() => setSelectedReservation(null)}>✕</button>
          
          <div className="reservation-header">
            <span className="big-emoji">{getSpeciesEmoji(selectedReservation.pet_species)}</span>
            <div>
              <h3>{selectedReservation.pet_name}</h3>
              <span
                className="status-badge large"
                style={{ backgroundColor: getStatusColor(selectedReservation.status) }}
              >
                {getStatusLabel(selectedReservation.status)}
              </span>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <label>Dueño</label>
              <span>{selectedReservation.owner_name}</span>
            </div>
            <div className="detail-item">
              <label>Teléfono</label>
              <span>{selectedReservation.owner_phone || 'No disponible'}</span>
            </div>
            <div className="detail-item">
              <label>Email</label>
              <span>{selectedReservation.owner_email}</span>
            </div>
            <div className="detail-item">
              <label>Servicio</label>
              <span>{selectedReservation.service_name || 'No especificado'}</span>
            </div>
            <div className="detail-item">
              <label>Fecha inicio</label>
              <span>{selectedReservation.start_date}</span>
            </div>
            <div className="detail-item">
              <label>Fecha fin</label>
              <span>{selectedReservation.end_date}</span>
            </div>
            <div className="detail-item">
              <label>Duración</label>
              <span>{selectedReservation.duration_days} días</span>
            </div>
            <div className="detail-item">
              <label>Precio total</label>
              <span className="price">${parseFloat(selectedReservation.total_price).toFixed(2)}</span>
            </div>
          </div>

          {selectedReservation.notes && (
            <div className="detail-notes">
              <label>Notas</label>
              <p>{selectedReservation.notes}</p>
            </div>
          )}

          {selectedReservation.status === 'pending' && (
            <div className="modal-actions">
              <button
                className="btn-confirm large"
                onClick={() => handleReservationAction(selectedReservation.id, 'confirmed')}
              >
                ✓ Confirmar Reserva
              </button>
              <button
                className="btn-cancel large"
                onClick={() => handleReservationAction(selectedReservation.id, 'cancelled')}
              >
                ✕ Rechazar Reserva
              </button>
            </div>
          )}

          {selectedReservation.status === 'confirmed' && (
            <div className="modal-actions">
              <button
                className="btn-complete large"
                onClick={() => handleReservationAction(selectedReservation.id, 'completed')}
              >
                ✓ Marcar Completada
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="calendar-modal-overlay" onClick={onClose}>
      <div className="calendar-modal" onClick={(e) => e.stopPropagation()}>
        <div className="calendar-modal-header">
          <h2>📅 Calendario de Reservas</h2>
          <div className="header-actions">
            <button className="btn-new-reservation" onClick={() => handleOpenNewReservation()}>
              ➕ Nueva Reserva
            </button>
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="calendar-content">
          {loading ? (
            <div className="loading">Cargando calendario...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : (
            <div className="calendar-layout">
              <div className="calendar-main">
                {renderCalendar()}
              </div>
              <div className="calendar-sidebar">
                {renderDayDetail()}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedReservation && renderReservationDetail()}
      {showNewReservation && renderNewReservationForm()}

      <style>{`
        .calendar-modal-overlay {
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
          padding: 16px;
          box-sizing: border-box;
        }

        .calendar-modal {
          background: white;
          border-radius: 16px;
          width: 95vw;
          max-width: 1200px;
          height: 90vh;
          max-height: 800px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }

        .calendar-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
          flex-shrink: 0;
        }

        .calendar-modal-header h2 {
          margin: 0;
          font-size: 1.25rem;
          color: #1f2937;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .btn-new-reservation {
          background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.875rem;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .btn-new-reservation:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
        }

        .close-btn {
          background: #f3f4f6;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          color: #6b7280;
          padding: 6px 10px;
          border-radius: 6px;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: #e5e7eb;
          color: #374151;
        }

        .calendar-content {
          flex: 1;
          overflow: auto;
          padding: 16px;
        }

        .calendar-layout {
          display: grid;
          grid-template-columns: 1fr 280px;
          gap: 16px;
          height: 100%;
          min-height: 0;
        }

        .calendar-main {
          min-width: 0;
          overflow: hidden;
        }

        .calendar-sidebar {
          min-width: 0;
          overflow-y: auto;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .calendar-header h3 {
          margin: 0;
          text-transform: capitalize;
          font-size: 1.1rem;
          color: #1f2937;
        }

        .calendar-grid .nav-btn {
          background: #f3f4f6;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
          color: #374151;
          transition: all 0.2s;
        }

        .calendar-grid .nav-btn:hover {
          background: #e5e7eb;
        }

        .weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
          margin-bottom: 4px;
        }

        .weekday {
          text-align: center;
          padding: 6px 4px;
          font-weight: 600;
          color: #6b7280;
          font-size: 0.75rem;
          text-transform: uppercase;
        }

        .days-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
        }

        .day-cell {
          aspect-ratio: 1;
          padding: 4px;
          background: #f9fafb;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          min-height: 60px;
          font-size: 0.8rem;
        }

        .day-cell.has-day:hover {
          background: #e0f2fe;
          border-color: #22c55e;
        }

        .day-cell.selected {
          border: 2px solid #22c55e;
          background: #dcfce7;
        }

        .day-cell.low { background: #dcfce7; }
        .day-cell.medium { background: #fef3c7; }
        .day-cell.high { background: #fee2e2; }
        .day-cell.full { background: #fecaca; }

        .day-number {
          font-weight: 600;
          font-size: 0.85rem;
          color: #374151;
        }

        .occupancy-indicator {
          font-size: 0.65rem;
          color: #6b7280;
          margin-top: 1px;
        }

        .day-pets {
          display: flex;
          flex-wrap: wrap;
          gap: 1px;
          margin-top: auto;
        }

        .pet-dot {
          font-size: 0.7rem;
        }

        .more-pets {
          font-size: 0.6rem;
          color: #6b7280;
        }

        .calendar-legend {
          display: flex;
          gap: 12px;
          margin-top: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.75rem;
          color: #6b7280;
        }

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 3px;
        }

        .legend-color.low { background: #dcfce7; }
        .legend-color.medium { background: #fef3c7; }
        .legend-color.high { background: #fee2e2; }
        .legend-color.full { background: #fecaca; }

        /* Day Detail Sidebar */
        .day-detail {
          background: #f9fafb;
          border-radius: 10px;
          padding: 14px;
          height: fit-content;
          max-height: 100%;
          overflow-y: auto;
        }

        .day-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
          gap: 8px;
        }

        .day-detail-header h3 {
          margin: 0;
          text-transform: capitalize;
          font-size: 0.95rem;
          color: #1f2937;
          line-height: 1.3;
        }

        .occupancy-badge {
          background: #22c55e;
          color: white;
          padding: 3px 8px;
          border-radius: 12px;
          font-size: 0.7rem;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .btn-add-reservation {
          width: 100%;
          padding: 10px;
          background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 12px;
          transition: all 0.2s;
          font-size: 0.85rem;
        }

        .btn-add-reservation:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
        }

        .empty-day {
          text-align: center;
          padding: 20px 10px;
          color: #6b7280;
        }

        .empty-icon {
          font-size: 2rem;
          display: block;
          margin-bottom: 8px;
        }

        .empty-day p {
          margin: 0;
          font-size: 0.85rem;
        }

        .reservations-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .reservation-card {
          background: white;
          border-radius: 8px;
          padding: 10px;
          cursor: pointer;
          border: 1px solid #e5e7eb;
          transition: all 0.2s;
        }

        .reservation-card:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          border-color: #d1d5db;
        }

        .reservation-card.pending {
          border-left: 3px solid #f59e0b;
        }

        .reservation-card.confirmed {
          border-left: 3px solid #22c55e;
        }

        .reservation-pet {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }

        .pet-emoji {
          font-size: 1.5rem;
        }

        .pet-info {
          min-width: 0;
          flex: 1;
        }

        .pet-info strong {
          display: block;
          font-size: 0.9rem;
          color: #1f2937;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .owner-name {
          font-size: 0.75rem;
          color: #6b7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .reservation-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 6px;
        }

        .service {
          font-size: 0.75rem;
          color: #6b7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1;
        }

        .status-badge {
          padding: 2px 8px;
          border-radius: 10px;
          color: white;
          font-size: 0.65rem;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .status-badge.large {
          padding: 4px 12px;
          font-size: 0.8rem;
        }

        .reservation-actions {
          display: flex;
          gap: 6px;
          margin-top: 8px;
        }

        .btn-confirm, .btn-cancel, .btn-complete {
          flex: 1;
          padding: 6px 8px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.75rem;
          font-weight: 600;
          transition: all 0.2s;
        }

        .btn-confirm {
          background: #22c55e;
          color: white;
        }

        .btn-confirm:hover {
          background: #16a34a;
        }

        .btn-cancel {
          background: #ef4444;
          color: white;
        }

        .btn-cancel:hover {
          background: #dc2626;
        }

        .btn-complete {
          background: #6366f1;
          color: white;
        }

        .btn-confirm.large, .btn-cancel.large, .btn-complete.large {
          padding: 10px;
          font-size: 0.9rem;
        }

        /* Reservation Detail Modal */
        .reservation-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1100;
          padding: 16px;
        }

        .reservation-modal-content {
          background: white;
          border-radius: 12px;
          padding: 20px;
          max-width: 420px;
          width: 100%;
          position: relative;
          max-height: 90vh;
          overflow-y: auto;
        }

        .reservation-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .big-emoji {
          font-size: 2.5rem;
        }

        .reservation-header h3 {
          margin: 0 0 4px;
          font-size: 1.1rem;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .detail-item {
          background: #f9fafb;
          padding: 8px 10px;
          border-radius: 6px;
        }

        .detail-item label {
          display: block;
          font-size: 0.7rem;
          color: #6b7280;
          margin-bottom: 2px;
          text-transform: uppercase;
        }

        .detail-item span {
          font-weight: 500;
          font-size: 0.9rem;
          color: #1f2937;
        }

        .detail-item .price {
          color: #22c55e;
          font-size: 1rem;
          font-weight: 700;
        }

        .detail-notes {
          margin-top: 12px;
          padding: 10px;
          background: #fef3c7;
          border-radius: 6px;
        }

        .detail-notes label {
          font-size: 0.7rem;
          color: #92400e;
          display: block;
          margin-bottom: 4px;
          text-transform: uppercase;
        }

        .detail-notes p {
          margin: 0;
          font-size: 0.85rem;
          color: #78350f;
        }

        .modal-actions {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }

        .loading, .error {
          text-align: center;
          padding: 40px;
          color: #6b7280;
        }

        .error {
          color: #ef4444;
        }

        /* Responsive */
        @media (max-width: 900px) {
          .calendar-layout {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .calendar-sidebar {
            order: -1;
            max-height: 200px;
          }

          .day-detail {
            padding: 12px;
          }
        }

        @media (max-width: 600px) {
          .calendar-modal {
            width: 100%;
            height: 100%;
            max-height: 100%;
            border-radius: 0;
          }

          .calendar-modal-overlay {
            padding: 0;
          }

          .calendar-modal-header {
            padding: 12px 16px;
          }

          .calendar-modal-header h2 {
            font-size: 1.1rem;
          }

          .day-cell {
            min-height: 45px;
            padding: 3px;
          }

          .day-number {
            font-size: 0.75rem;
          }

          .occupancy-indicator {
            font-size: 0.55rem;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .header-actions {
            gap: 6px;
          }

          .btn-new-reservation {
            font-size: 0.75rem;
            padding: 6px 12px;
          }

          .calendar-legend {
            gap: 8px;
          }

          .legend-item {
            font-size: 0.65rem;
          }
        }

        /* New Reservation Modal */
        .new-reservation-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1100;
          padding: 16px;
        }

        .new-reservation-content {
          background: white;
          border-radius: 12px;
          padding: 20px;
          max-width: 450px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
        }

        .new-reservation-content h3 {
          margin: 0 0 4px;
          font-size: 1.2rem;
          color: #1f2937;
        }

        .form-subtitle {
          color: #6b7280;
          margin: 0 0 16px;
          font-size: 0.85rem;
        }

        .form-group {
          margin-bottom: 12px;
        }

        .form-group label {
          display: block;
          margin-bottom: 4px;
          font-weight: 500;
          color: #374151;
          font-size: 0.85rem;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.9rem;
          box-sizing: border-box;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #22c55e;
          box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.1);
        }

        .form-group textarea {
          resize: vertical;
        }

        .form-help {
          display: block;
          font-size: 0.75rem;
          color: #6b7280;
          margin-top: 4px;
        }

        .form-help.warning {
          color: #f59e0b;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .form-actions {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }

        .btn-primary {
          flex: 1;
          background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
          color: white;
          border: none;
          padding: 10px 16px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.2s;
        }

        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .btn-secondary {
          background: #f3f4f6;
          color: #374151;
          border: none;
          padding: 10px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          background: #e5e7eb;
        }

        @media (max-width: 500px) {
          .new-reservation-content {
            max-height: 100vh;
            border-radius: 0;
            padding: 16px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default DaycareCalendar;
