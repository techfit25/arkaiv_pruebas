import React, { useState, useEffect, useMemo } from 'react';
import AddHealthRecordModal from './AddHealthRecordModal';
import EmergencyQRModal from './EmergencyQRModal';
import PetProfileView from './PetProfileView';
import AlertSystem from './AlertSystem';
import ReminderCalendar from './ReminderCalendar';
import AddPetModal from './AddPetModal';
import BottomNavigation from './BottomNavigation';
import MyReservations from './MyReservations';
import { useData } from './DataManager';
import './OwnerDashboard.css';

const OwnerDashboard = ({ user, onLogout }) => {
  const [showEventModal, setShowEventModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [showPetDetail, setShowPetDetail] = useState(false);
  const [showAlertSystem, setShowAlertSystem] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [showReservations, setShowReservations] = useState(false);

  const { pets, addPet, updatePet, addHealthRecord, loading, error, loadPetsFromBackend } = useData();
  
  // Cargar mascotas cuando se monta el componente
  useEffect(() => {
    loadPetsFromBackend();
  }, [loadPetsFromBackend]);
  
  // Asegurar que pets siempre sea un array
  const safePets = useMemo(() => Array.isArray(pets) ? pets : [], [pets]);

  // Calcular notificaciones pendientes
  const notificationCount = useMemo(() => {
    return safePets.reduce((count, pet) => {
      const reminders = pet.upcoming_reminders || [];
      return count + reminders.filter(r => r.days <= 7).length;
    }, 0);
  }, [safePets]);

  const handleAddEvent = (pet) => {
    setSelectedPet(pet);
    setShowEventModal(true);
  };

  const handleGenerateQR = (pet) => {
    setSelectedPet(pet);
    setShowQRModal(true);
  };

  const handleViewPetDetail = (pet) => {
    setSelectedPet(pet);
    setShowPetDetail(true);
  };

  const handleLogout = () => {
    onLogout();
  };

  const handleBackToDashboard = () => {
    setShowPetDetail(false);
    setSelectedPet(null);
  };

  const handleEditPet = (pet) => {
    setEditingPet(pet);
    setShowAddPetModal(true);
  };

  const handleSavePet = async (petData, photoFile) => {
    try {
      if (editingPet) {
        await updatePet(editingPet.id, petData, photoFile);
        alert('✅ Mascota actualizada exitosamente');
      } else {
        await addPet(petData, photoFile);
      }
      setShowAddPetModal(false);
      setEditingPet(null);
    } catch (error) {
      console.error('Error al guardar mascota:', error);
      alert('❌ Error: ' + error.message);
    }
  };

  const handleCloseModal = () => {
    setShowAddPetModal(false);
    setEditingPet(null);
  };

  const handleTabChange = (tab) => {
    if (tab === 'add') {
      setShowAddPetModal(true);
    } else if (tab === 'calendar') {
      setShowCalendar(true);
    } else if (tab === 'alerts') {
      setShowAlertSystem(true);
    } else if (tab === 'reservations') {
      setShowReservations(true);
    } else {
      setActiveTab(tab);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getReminderIcon = (type) => {
    switch(type) {
      case 'deworming': return '🪱';
      case 'vaccine': return '💉';
      case 'checkup': return '🏥';
      default: return '📅';
    }
  };

  const getReminderColor = (days) => {
    if (days <= 0) return 'urgent';
    if (days <= 7) return 'warning';
    if (days <= 30) return 'info';
    return 'normal';
  };

  const getSpeciesEmoji = (species) => {
    switch(species) {
      case 'dog': return '🐕';
      case 'cat': return '🐱';
      case 'bird': return '🦜';
      case 'rabbit': return '🐰';
      default: return '🐾';
    }
  };

  // Si se está mostrando el detalle de una mascota, renderizar PetProfileView
  if (showPetDetail && selectedPet) {
    return (
      <PetProfileView
        pet={selectedPet}
        onBack={handleBackToDashboard}
        onEdit={handleEditPet}
      />
    );
  }

  // Renderizar contenido según la pestaña activa
  const renderContent = () => {
    if (activeTab === 'profile') {
      return renderProfileSection();
    }
    return renderHomeSection();
  };

  // Sección de perfil de usuario
  const renderProfileSection = () => (
    <div className="profile-section">
      <h3>👤 Mi Perfil</h3>
      
      <div className="profile-item">
        <div className="profile-icon">📧</div>
        <div className="profile-info">
          <span className="profile-label">Email</span>
          <span className="profile-value">{user.email}</span>
        </div>
      </div>
      
      <div className="profile-item">
        <div className="profile-icon">👤</div>
        <div className="profile-info">
          <span className="profile-label">Nombre</span>
          <span className="profile-value">{user.name}</span>
        </div>
      </div>
      
      <div className="profile-item">
        <div className="profile-icon">🐾</div>
        <div className="profile-info">
          <span className="profile-label">Mascotas registradas</span>
          <span className="profile-value">{safePets.length}</span>
        </div>
      </div>

      <div className="profile-item">
        <div className="profile-icon">📅</div>
        <div className="profile-info">
          <span className="profile-label">Recordatorios pendientes</span>
          <span className="profile-value">{notificationCount}</span>
        </div>
      </div>
      
      <div className="profile-logout">
        <button className="btn-logout-mobile" onClick={handleLogout}>
          🚪 Cerrar Sesión
        </button>
      </div>
    </div>
  );

  // Sección principal (home)
  const renderHomeSection = () => (
    <>
      {/* Indicadores de estado */}
      {loading && (
        <div className="loading-indicator">
          <p>Cargando mascotas...</p>
        </div>
      )}
      
      {error && (
        <div className="error-indicator">
          <p>Error: {error}</p>
        </div>
      )}

      {/* Sección de Recordatorios */}
      {safePets.length > 0 && (
        <div className="reminders-section">
          <div className="section-header">
            <h3>📅 Próximos Recordatorios</h3>
            <button className="btn-primary" onClick={() => setShowCalendar(true)}>
              Ver todo
            </button>
          </div>
          <div className="reminders-compact">
            {safePets.flatMap(pet => pet.upcoming_reminders || []).length > 0 ? (
              safePets.flatMap(pet => pet.upcoming_reminders || [])
                .sort((a, b) => a.days - b.days)
                .slice(0, 6)
                .map((reminder, index) => (
                <div key={index} className={`reminder-item-compact ${getReminderColor(reminder.days)}`}>
                  <span className="reminder-icon-compact">{getReminderIcon(reminder.type)}</span>
                  <div className="reminder-info-compact">
                    <span className="reminder-title-compact">{reminder.message}</span>
                    <span className="reminder-time-compact">
                      {reminder.days <= 0 
                        ? `⚠️ Atrasado ${Math.abs(reminder.days)} días`
                        : reminder.days === 1
                        ? '🔔 Mañana'
                        : `En ${reminder.days} días`
                      }
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-reminders-compact">
                <p>🎉 ¡Todo al día! No tienes recordatorios pendientes.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      {safePets.length > 0 && (
        <div className="quick-actions-owner">
          <button className="quick-action-btn" onClick={() => setShowReservations(true)}>
            <span className="action-icon">🏠</span>
            <span className="action-label">Reservas</span>
          </button>
          <button className="quick-action-btn" onClick={() => setShowCalendar(true)}>
            <span className="action-icon">📅</span>
            <span className="action-label">Calendario</span>
          </button>
          <button className="quick-action-btn" onClick={() => setShowAddPetModal(true)}>
            <span className="action-icon">➕</span>
            <span className="action-label">Mascota</span>
          </button>
        </div>
      )}

      {safePets.length === 0 ? (
        <div className="no-pets">
          <div className="no-pets-icon">🐾</div>
          <h3>¡Bienvenido a Arkaiv!</h3>
          <p>Registra tu primera mascota para comenzar a llevar su historial médico completo y recibir recordatorios importantes.</p>
          <button className="btn-primary" onClick={() => setShowAddPetModal(true)}>
            ➕ Registrar mi mascota
          </button>
        </div>
      ) : (
        <div className="pets-section">
          <div className="section-header">
            <h3>🐾 Mis Mascotas ({safePets.length})</h3>
          </div>
          <div className="pets-grid">
            {safePets.map(pet => (
              <div key={pet.id} className="pet-card" onClick={() => handleViewPetDetail(pet)}>
                <div className="pet-header">
                  <div className="pet-photo">
                    {pet.photo_url ? (
                      <img src={pet.photo_url} alt={pet.name} className="pet-photo-img" />
                    ) : (
                      <div className="pet-photo-placeholder">
                        {getSpeciesEmoji(pet.species)}
                      </div>
                    )}
                  </div>
                  <div className="pet-header-info">
                    <h4>{pet.name}</h4>
                    <p className="pet-breed">{pet.breed}</p>
                  </div>
                  <div className="pet-status">
                    {pet.hasRecords ? (
                      <span className="status-badge healthy">Activo</span>
                    ) : (
                      <span className="status-badge new">Nuevo</span>
                    )}
                  </div>
                </div>
                
                <div className="pet-info">
                  <div className="pet-details">
                    <span>🎂 {pet.age} {pet.age === 1 ? 'año' : 'años'}</span>
                    <span>⚖️ {pet.weight} kg</span>
                    <span>{pet.gender_display === 'Macho' ? '♂️' : '♀️'} {pet.gender_display || 'N/A'}</span>
                  </div>
                </div>

                {/* Próximas fechas importantes */}
                {pet.hasRecords && (pet.next_deworming_date || pet.next_vaccine_date) && (
                  <div className="pet-reminders">
                    {pet.next_deworming_date && (
                      <div className={`reminder-item ${getReminderColor(pet.next_deworming_date.days_until)}`}>
                        <span className="reminder-icon">🪱</span>
                        <span className="reminder-text">
                          Desparasitación: {formatDate(pet.next_deworming_date.date)}
                        </span>
                      </div>
                    )}
                    {pet.next_vaccine_date && (
                      <div className={`reminder-item ${getReminderColor(pet.next_vaccine_date.days_until)}`}>
                        <span className="reminder-icon">💉</span>
                        <span className="reminder-text">
                          Vacuna: {formatDate(pet.next_vaccine_date.date)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="pet-actions" onClick={(e) => e.stopPropagation()}>
                  <button 
                    className="btn-primary"
                    onClick={() => handleViewPetDetail(pet)}
                  >
                    📋 Ver Perfil
                  </button>
                  <button 
                    className="btn-secondary"
                    onClick={() => handleGenerateQR(pet)}
                  >
                    🆘 QR Emergencia
                  </button>
                  {pet.hasRecords && (
                    <button 
                      className="btn-secondary"
                      onClick={() => handleAddEvent(pet)}
                    >
                      📝 Agregar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="owner-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <h2>Hola, {user.name.split(' ')[0]}</h2>
              <p>{safePets.length} {safePets.length === 1 ? 'mascota' : 'mascotas'} registradas</p>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="container">
          {renderContent()}
        </div>
      </main>

      {/* Bottom Navigation - Solo visible en móvil */}
      <BottomNavigation 
        activeTab={activeTab}
        onTabChange={handleTabChange}
        notificationCount={notificationCount}
      />

      {showEventModal && selectedPet && (
        <AddHealthRecordModal
          pet={selectedPet}
          onClose={() => setShowEventModal(false)}
          onSubmit={async (eventData) => {
            try {
              await addHealthRecord(selectedPet.id, eventData);
              setShowEventModal(false);
              await loadPetsFromBackend();
              alert('✅ Evento médico registrado exitosamente');
            } catch (error) {
              alert('❌ Error al registrar evento: ' + error.message);
            }
          }}
        />
      )}

      {showQRModal && (
        <EmergencyQRModal
          pet={selectedPet}
          onClose={() => setShowQRModal(false)}
        />
      )}

      {showAlertSystem && (
        <AlertSystem
          pet={safePets[0]}
          onClose={() => setShowAlertSystem(false)}
        />
      )}

      {showCalendar && (
        <ReminderCalendar
          pets={safePets}
          onClose={() => setShowCalendar(false)}
        />
      )}

      {showAddPetModal && (
        <AddPetModal 
          pet={editingPet}
          onClose={handleCloseModal}
          onSubmit={handleSavePet}
        />
      )}

      {showReservations && (
        <MyReservations
          onClose={() => setShowReservations(false)}
          pets={safePets}
        />
      )}
    </div>
  );
};

export default OwnerDashboard;
