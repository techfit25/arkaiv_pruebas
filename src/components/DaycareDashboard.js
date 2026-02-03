import React, { useState, useEffect } from 'react';
import { getDaycareDashboard, getDaycarePets, getDaycareReminders, getDaycarePetDetail, getDaycareReservations } from '../services/daycareService';
import DaycareSettings from './DaycareSettings';
import DaycareCalendar from './DaycareCalendar';
import CreateOwnerModal from './CreateOwnerModal';
import './DaycareDashboard.css';

const DaycareDashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [pets, setPets] = useState([]);
  const [reminders, setReminders] = useState(null);
  const [reservationsStats, setReservationsStats] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ species: '', search: '' });
  
  // Modal states
  const [showSettings, setShowSettings] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showCreateOwner, setShowCreateOwner] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (activeSection === 'pets') {
      loadPets();
    } else if (activeSection === 'reminders') {
      loadReminders();
    }
  }, [activeSection, filters]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [dashboardData, reservationsData] = await Promise.all([
        getDaycareDashboard(),
        getDaycareReservations({ status: '' }).catch(() => ({ stats: null }))
      ]);
      setDashboard(dashboardData);
      setReservationsStats(reservationsData.stats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPets = async () => {
    try {
      setLoading(true);
      const data = await getDaycarePets(filters);
      setPets(data.pets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadReminders = async () => {
    try {
      setLoading(true);
      const data = await getDaycareReminders({ days: 30 });
      setReminders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewPet = async (petId) => {
    try {
      setLoading(true);
      const data = await getDaycarePetDetail(petId);
      setSelectedPet(data);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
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

  const getReminderTypeEmoji = (type) => {
    switch (type) {
      case 'vaccine': return '💉';
      case 'deworming': return '🪱';
      case 'checkup': return '🏥';
      default: return '📅';
    }
  };

  const getUrgencyClass = (days) => {
    if (days <= 0) return 'overdue';
    if (days <= 7) return 'urgent';
    return 'normal';
  };

  const renderDashboard = () => (
    <div className="daycare-dashboard-content">
      <div className="welcome-banner">
        <div className="welcome-text">
          <h2>🏠 {dashboard?.business?.name || 'Mi Guardería'}</h2>
          <p>Panel de control de mascotas bajo tu cuidado</p>
        </div>
        <div className="welcome-actions">
          <button className="btn-action" onClick={() => setShowSettings(true)}>
            ⚙️ Configurar
          </button>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="quick-actions">
        <button className="action-card" onClick={() => setShowCalendar(true)}>
          <span className="action-icon">📅</span>
          <span className="action-text">Ver Calendario</span>
        </button>
        <button className="action-card" onClick={() => setShowCreateOwner(true)}>
          <span className="action-icon">➕</span>
          <span className="action-text">Agregar Dueño/Mascota</span>
        </button>
        <button className="action-card" onClick={() => setShowSettings(true)}>
          <span className="action-icon">💰</span>
          <span className="action-text">Precios y Servicios</span>
        </button>
      </div>

      {/* Stats rápidas - clickeables */}
      <div className="quick-stats">
        <div className="quick-stat clickable" onClick={() => setActiveSection('pets')}>
          <span className="stat-icon">🐾</span>
          <span className="stat-value">{dashboard?.stats?.total_pets || 0}</span>
          <span className="stat-label">MASCOTAS</span>
        </div>
        <div className="quick-stat warning clickable" onClick={() => setActiveSection('reminders')}>
          <span className="stat-icon">⚠️</span>
          <span className="stat-value">{dashboard?.stats?.urgent_reminders || 0}</span>
          <span className="stat-label">URGENTES</span>
        </div>
        <div className="quick-stat clickable" onClick={() => setShowCalendar(true)}>
          <span className="stat-icon">📆</span>
          <span className="stat-value">{reservationsStats?.pending || 0}</span>
          <span className="stat-label">RESERVAS PEND.</span>
        </div>
        <div className="quick-stat clickable" onClick={() => setActiveSection('reminders')}>
          <span className="stat-icon">📅</span>
          <span className="stat-value">{dashboard?.stats?.total_reminders || 0}</span>
          <span className="stat-label">RECORDATORIOS</span>
        </div>
      </div>

      {/* Recordatorios urgentes */}
      {dashboard?.urgent_reminders?.length > 0 && (
        <div className="section-card urgent-section">
          <h3>⚠️ Atención Urgente</h3>
          <div className="urgent-list">
            {dashboard.urgent_reminders.map((reminder, idx) => (
              <div key={idx} className={`reminder-card ${getUrgencyClass(reminder.days)}`}>
                <div className="reminder-icon">{getReminderTypeEmoji(reminder.type)}</div>
                <div className="reminder-info">
                  <span className="reminder-pet">
                    {getSpeciesEmoji(reminder.pet_species)} {reminder.pet_name}
                  </span>
                  <span className="reminder-message">{reminder.message}</span>
                  <span className="reminder-owner">📱 {reminder.owner_name}</span>
                </div>
                <div className="reminder-days">
                  {reminder.days <= 0 ? (
                    <span className="days-badge overdue">VENCIDO</span>
                  ) : (
                    <span className="days-badge">{reminder.days}d</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Próximos recordatorios */}
      {dashboard?.upcoming_reminders?.length > 0 && (
        <div className="section-card">
          <h3>📅 Próximos Recordatorios</h3>
          <div className="reminders-list">
            {dashboard.upcoming_reminders.slice(0, 10).map((reminder, idx) => (
              <div key={idx} className={`reminder-item ${getUrgencyClass(reminder.days)}`}>
                <span className="reminder-type">{getReminderTypeEmoji(reminder.type)}</span>
                <span className="reminder-pet-name">
                  {getSpeciesEmoji(reminder.pet_species)} {reminder.pet_name}
                </span>
                <span className="reminder-text">{reminder.message}</span>
                <span className={`reminder-time ${getUrgencyClass(reminder.days)}`}>
                  {reminder.days <= 0 ? 'Vencido' : `${reminder.days} días`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderPets = () => (
    <div className="daycare-pets-content">
      <div className="section-header">
        <h2>🐾 Mascotas Bajo Mi Cuidado</h2>
      </div>

      {/* Filtros */}
      <div className="filters-bar">
        <input
          type="text"
          placeholder="Buscar mascota o dueño..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="search-input"
        />
        <select
          value={filters.species}
          onChange={(e) => setFilters({ ...filters, species: e.target.value })}
          className="filter-select"
        >
          <option value="">Todas las especies</option>
          <option value="dog">Perros</option>
          <option value="cat">Gatos</option>
          <option value="bird">Aves</option>
          <option value="rabbit">Conejos</option>
        </select>
      </div>

      {/* Lista de mascotas */}
      <div className="pets-grid">
        {pets.map(item => (
          <div key={item.assignment_id} className="pet-card-daycare">
            <div className="pet-header-dc">
              <div className="pet-photo-dc">
                {item.pet.photo_url ? (
                  <img src={item.pet.photo_url} alt={item.pet.name} />
                ) : (
                  <span className="photo-placeholder">{getSpeciesEmoji(item.pet.species)}</span>
                )}
              </div>
              <div className="pet-basic-info">
                <h4>{item.pet.name}</h4>
                <p className="pet-breed">{item.pet.breed}</p>
                <p className="pet-owner">👤 {item.owner.name}</p>
              </div>
              {item.health.urgent_count > 0 && (
                <span className="urgent-badge">{item.health.urgent_count}</span>
              )}
            </div>

            <div className="pet-details-dc">
              <span>🎂 {item.pet.age} años</span>
              <span>⚖️ {item.pet.weight} kg</span>
              <span>{item.pet.gender === 'male' ? '♂️' : '♀️'} {item.pet.gender_display}</span>
            </div>

            {/* Alertas de salud */}
            <div className="pet-health-alerts">
              {item.health.next_deworming && (
                <div className={`health-alert ${item.health.next_deworming.is_overdue ? 'overdue' : item.health.next_deworming.days_until <= 7 ? 'warning' : ''}`}>
                  🪱 Desparasitación: {item.health.next_deworming.is_overdue ? 'VENCIDA' : `${item.health.next_deworming.days_until}d`}
                </div>
              )}
              {item.health.next_vaccine && (
                <div className={`health-alert ${item.health.next_vaccine.is_overdue ? 'overdue' : item.health.next_vaccine.days_until <= 7 ? 'warning' : ''}`}>
                  💉 Vacuna: {item.health.next_vaccine.is_overdue ? 'VENCIDA' : `${item.health.next_vaccine.days_until}d`}
                </div>
              )}
            </div>

            <div className="pet-actions-dc">
              <button className="btn-view" onClick={() => handleViewPet(item.pet.id)}>
                📋 Ver Perfil
              </button>
              {item.can_view_owner && item.owner.phone && (
                <a href={`tel:${item.owner.phone}`} className="btn-call">
                  📞 Llamar Dueño
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {pets.length === 0 && !loading && (
        <div className="empty-state">
          <span className="empty-icon">🐾</span>
          <h3>No tienes mascotas asignadas</h3>
          <p>Los dueños pueden asignarte sus mascotas para que las cuides.</p>
        </div>
      )}
    </div>
  );

  const renderReminders = () => (
    <div className="daycare-reminders-content">
      <div className="section-header">
        <h2>📅 Todos los Recordatorios</h2>
      </div>

      {reminders && (
        <>
          {/* Summary */}
          <div className="reminders-summary">
            <div className="summary-item overdue">
              <span className="summary-count">{reminders.summary.overdue}</span>
              <span className="summary-label">Vencidos</span>
            </div>
            <div className="summary-item urgent">
              <span className="summary-count">{reminders.summary.urgent}</span>
              <span className="summary-label">Urgentes (7d)</span>
            </div>
            <div className="summary-item upcoming">
              <span className="summary-count">{reminders.summary.upcoming}</span>
              <span className="summary-label">Próximos</span>
            </div>
          </div>

          {/* Vencidos */}
          {reminders.overdue.length > 0 && (
            <div className="reminder-section overdue">
              <h3>🚨 Vencidos</h3>
              {reminders.overdue.map((r, idx) => (
                <div key={idx} className="reminder-row">
                  <span className="r-icon">{getReminderTypeEmoji(r.type)}</span>
                  <span className="r-pet">{getSpeciesEmoji(r.pet_species)} {r.pet_name}</span>
                  <span className="r-message">{r.message}</span>
                  <span className="r-days overdue">{Math.abs(r.days)}d atrás</span>
                  <span className="r-owner">📱 {r.owner_name}</span>
                </div>
              ))}
            </div>
          )}

          {/* Urgentes */}
          {reminders.urgent.length > 0 && (
            <div className="reminder-section urgent">
              <h3>⚠️ Urgentes (próximos 7 días)</h3>
              {reminders.urgent.map((r, idx) => (
                <div key={idx} className="reminder-row">
                  <span className="r-icon">{getReminderTypeEmoji(r.type)}</span>
                  <span className="r-pet">{getSpeciesEmoji(r.pet_species)} {r.pet_name}</span>
                  <span className="r-message">{r.message}</span>
                  <span className="r-days urgent">{r.days}d</span>
                  <span className="r-owner">📱 {r.owner_name}</span>
                </div>
              ))}
            </div>
          )}

          {/* Próximos */}
          {reminders.upcoming.length > 0 && (
            <div className="reminder-section upcoming">
              <h3>📅 Próximos</h3>
              {reminders.upcoming.map((r, idx) => (
                <div key={idx} className="reminder-row">
                  <span className="r-icon">{getReminderTypeEmoji(r.type)}</span>
                  <span className="r-pet">{getSpeciesEmoji(r.pet_species)} {r.pet_name}</span>
                  <span className="r-message">{r.message}</span>
                  <span className="r-days">{r.days}d</span>
                  <span className="r-owner">📱 {r.owner_name}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderPetDetail = () => {
    if (!selectedPet) return null;
    
    const { pet, owner, medical, assignment, reminders: petReminders, visits_history, visits_summary } = selectedPet;
    
    const getStatusColor = (status) => {
      switch (status) {
        case 'completed': return '#22c55e';
        case 'confirmed': return '#3b82f6';
        case 'pending': return '#f59e0b';
        case 'cancelled': return '#ef4444';
        default: return '#6b7280';
      }
    };
    
    return (
      <div className="pet-detail-modal">
        <div className="modal-overlay" onClick={() => setSelectedPet(null)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedPet(null)}>✕</button>
            
            <div className="pet-detail-header">
              <div className="pet-photo-large">
                {pet.photo_url ? (
                  <img src={pet.photo_url} alt={pet.name} />
                ) : (
                  <span className="photo-placeholder-lg">{getSpeciesEmoji(pet.species)}</span>
                )}
              </div>
              <div className="pet-info-header">
                <h2>{pet.name}</h2>
                <p>{pet.species_display} • {pet.breed}</p>
                <div className="pet-meta">
                  <span>🎂 {pet.age} años</span>
                  <span>⚖️ {pet.weight} kg</span>
                  <span>{pet.gender === 'male' ? '♂️' : '♀️'} {pet.gender_display}</span>
                </div>
              </div>
            </div>

            {/* Dueño */}
            <div className="detail-section">
              <h3>👤 Dueño</h3>
              <div className="owner-info">
                <span className="owner-name">{owner.name}</span>
                {owner.phone && <a href={`tel:${owner.phone}`} className="owner-phone">📞 {owner.phone}</a>}
                {owner.email && <span className="owner-email">📧 {owner.email}</span>}
              </div>
            </div>

            {/* Resumen de Visitas */}
            {visits_summary && (
              <div className="detail-section visits-summary-section">
                <h3>📊 Resumen de Visitas</h3>
                <div className="visits-stats-grid">
                  <div className="visit-stat">
                    <span className="stat-number">{visits_summary.total_visits}</span>
                    <span className="stat-label">Total Reservas</span>
                  </div>
                  <div className="visit-stat">
                    <span className="stat-number">{visits_summary.completed_visits}</span>
                    <span className="stat-label">Completadas</span>
                  </div>
                  <div className="visit-stat">
                    <span className="stat-number">{visits_summary.total_days}</span>
                    <span className="stat-label">Días Totales</span>
                  </div>
                  <div className="visit-stat highlight">
                    <span className="stat-number">${visits_summary.total_spent}</span>
                    <span className="stat-label">Total Gastado</span>
                  </div>
                </div>
                {visits_summary.first_visit && (
                  <p className="visits-dates">
                    Primera visita: <strong>{visits_summary.first_visit}</strong> | 
                    Última visita: <strong>{visits_summary.last_visit}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Historial de Visitas */}
            {visits_history && visits_history.length > 0 && (
              <div className="detail-section visits-history-section">
                <h3>📅 Historial de Visitas</h3>
                <div className="visits-list">
                  {visits_history.map((visit, idx) => (
                    <div key={visit.id || idx} className={`visit-item ${visit.status}`}>
                      <div className="visit-header">
                        <div className="visit-dates">
                          <span className="visit-date-range">
                            {visit.start_date} → {visit.end_date}
                          </span>
                          <span className="visit-days">{visit.days} día{visit.days > 1 ? 's' : ''}</span>
                        </div>
                        <span 
                          className="visit-status-badge"
                          style={{ backgroundColor: getStatusColor(visit.status) }}
                        >
                          {visit.status_display}
                        </span>
                      </div>
                      <div className="visit-details">
                        <span className="visit-service">{visit.service_name}</span>
                        <span className="visit-price">${visit.total_price.toFixed(2)}</span>
                      </div>
                      {visit.notes && (
                        <p className="visit-notes">{visit.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recordatorios */}
            {petReminders && petReminders.length > 0 && (
              <div className="detail-section">
                <h3>🔔 Recordatorios</h3>
                <div className="reminders-mini">
                  {petReminders.slice(0, 5).map((r, idx) => (
                    <div key={idx} className={`reminder-mini ${getUrgencyClass(r.days)}`}>
                      {getReminderTypeEmoji(r.type)} {r.message}
                      <span className="days">{r.days <= 0 ? 'Vencido' : `${r.days}d`}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Historial médico */}
            {medical && (
              <>
                {medical.allergies.length > 0 && (
                  <div className="detail-section allergies">
                    <h3>⚠️ Alergias</h3>
                    <div className="allergies-list">
                      {medical.allergies.map(a => (
                        <div key={a.id} className={`allergy-item ${a.severity}`}>
                          <span className="allergy-name">{a.name}</span>
                          <span className="allergy-severity">{a.severity_display}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {medical.feeding.length > 0 && (
                  <div className="detail-section">
                    <h3>🍽️ Alimentación</h3>
                    {medical.feeding.map(f => (
                      <div key={f.id} className="feeding-item">
                        <strong>{f.food_type}</strong> {f.brand && `- ${f.brand}`}
                        <p>{f.quantity} - {f.frequency}</p>
                        {f.special_notes && <p className="notes">{f.special_notes}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {medical.vaccines.length > 0 && (
                  <div className="detail-section">
                    <h3>💉 Vacunas</h3>
                    <div className="records-list">
                      {medical.vaccines.slice(0, 5).map(v => (
                        <div key={v.id} className="record-item">
                          <span className="record-name">{v.vaccine_name}</span>
                          <span className="record-date">{v.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {medical.dewormings.length > 0 && (
                  <div className="detail-section">
                    <h3>🪱 Desparasitaciones</h3>
                    <div className="records-list">
                      {medical.dewormings.slice(0, 5).map(d => (
                        <div key={d.id} className="record-item">
                          <span className="record-name">{d.product_name}</span>
                          <span className="record-date">{d.date}</span>
                          {d.next_due && (
                            <span className="next-due">Próx: {d.next_due}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="daycare-dashboard">
      <header className="daycare-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🏠 {user.business_name || 'Guardería'}</h1>
            <span className="role-badge">Guardería</span>
          </div>
          <div className="header-right">
            <span className="user-name">{user.name}</span>
            <button className="btn-logout" onClick={onLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <nav className="daycare-nav">
        <div className="nav-container">
          <button
            className={`nav-btn ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveSection('dashboard')}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-text">Dashboard</span>
          </button>
          <button
            className={`nav-btn ${activeSection === 'pets' ? 'active' : ''}`}
            onClick={() => setActiveSection('pets')}
          >
            <span className="nav-icon">🐾</span>
            <span className="nav-text">Mascotas</span>
          </button>
          <button
            className="nav-btn"
            onClick={() => setShowCalendar(true)}
          >
            <span className="nav-icon">📆</span>
            <span className="nav-text">Reservas</span>
          </button>
          <button
            className={`nav-btn ${activeSection === 'reminders' ? 'active' : ''}`}
            onClick={() => setActiveSection('reminders')}
          >
            <span className="nav-icon">📅</span>
            <span className="nav-text">Recordatorios</span>
          </button>
        </div>
      </nav>

      <main className="daycare-main">
        {loading && <div className="loading">Cargando...</div>}
        {error && <div className="error">{error}</div>}
        
        {!loading && activeSection === 'dashboard' && renderDashboard()}
        {!loading && activeSection === 'pets' && renderPets()}
        {!loading && activeSection === 'reminders' && renderReminders()}
      </main>

      {selectedPet && renderPetDetail()}

      {/* Modals */}
      {showSettings && (
        <DaycareSettings onClose={() => setShowSettings(false)} />
      )}

      {showCalendar && (
        <DaycareCalendar onClose={() => setShowCalendar(false)} />
      )}

      {showCreateOwner && (
        <CreateOwnerModal 
          onClose={() => setShowCreateOwner(false)}
          onSuccess={() => {
            loadPets();
            loadDashboard();
          }}
        />
      )}
    </div>
  );
};

export default DaycareDashboard;
