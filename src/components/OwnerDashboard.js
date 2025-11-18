import React, { useState, useEffect } from 'react';
import AddHealthRecordModal from './AddHealthRecordModal';
import EmergencyQRModal from './EmergencyQRModal';
import PetProfileView from './PetProfileView';
import AlertSystem from './AlertSystem';
import NotificationBell from './NotificationBell';
import ReminderCalendar from './ReminderCalendar';
import AddPetModal from './AddPetModal';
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

  const { pets, addPet, updatePet, deletePet, addHealthRecord, loading, error, loadPetsFromBackend } = useData();
  
  // Cargar mascotas cuando se monta el componente
  useEffect(() => {
    loadPetsFromBackend();
  }, [loadPetsFromBackend]); // Recargar si la función cambia
  
  // Asegurar que pets siempre sea un array
  const safePets = Array.isArray(pets) ? pets : [];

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

  const handleAddPet = async (petData, photoFile) => {
    try {
      await addPet(petData, photoFile);
      setShowAddPetModal(false);
      // La mascota se recarga automáticamente desde el backend
    } catch (error) {
      console.error('Error al agregar mascota:', error);
      alert('Error al registrar la mascota: ' + error.message);
    }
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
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

  return (
    <div className="owner-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <h2>Hola, {user.name}</h2>
              <p>Panel del Dueño</p>
            </div>
            <div className="user-actions">
              <NotificationBell 
                pet={safePets[0]} 
                onOpenAlerts={() => setShowAlertSystem(true)}
              />
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="container">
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
                <div className="reminders-section">
                  <div className="section-header">
                    <h3>📅 Próximos Recordatorios</h3>
                    <button className="btn-primary" onClick={() => setShowCalendar(true)}>
                      📅 Ver Calendario Completo
                    </button>
                  </div>
                  <div className="reminders-compact">
                    {safePets.length > 0 && safePets.flatMap(pet => pet.upcoming_reminders || []).length > 0 ? (
                      safePets.flatMap(pet => pet.upcoming_reminders || [])
                        .sort((a, b) => a.days - b.days)
                        .slice(0, 4)
                        .map((reminder, index) => (
                        <div key={index} className={`reminder-item-compact ${getReminderColor(reminder.days)}`}>
                          <span className="reminder-icon-compact">{getReminderIcon(reminder.type)}</span>
                          <div className="reminder-info-compact">
                            <span className="reminder-title-compact">{reminder.message}</span>
                            <span className="reminder-time-compact">
                              {reminder.days <= 0 
                                ? `Atrasado ${Math.abs(reminder.days)}d`
                                : reminder.days === 1
                                ? 'Mañana'
                                : `En ${reminder.days}d`
                              }
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="no-reminders-compact">
                        <p>🎉 ¡No tienes recordatorios pendientes!</p>
                      </div>
                    )}
                  </div>
                </div>

          {safePets.length === 0 ? (
            <div className="no-pets">
              <div className="no-pets-icon">🐾</div>
              <h3>No tienes mascotas registradas</h3>
              <p>Comienza registrando tu primera mascota para mantener su historial médico completo y actualizado</p>
              <button className="btn-primary" onClick={() => setShowAddPetModal(true)}>
                ➕ Registrar mi mascota
              </button>
            </div>
          ) : (
            <>
              <div className="pets-section">
                <div className="section-header">
                  <h3>Mis Mascotas ({safePets.length})</h3>
                  <button className="btn-primary" onClick={() => setShowAddPetModal(true)}>
                    ➕ Agregar Nueva Mascota
                  </button>
                </div>
                <div className="pets-grid">
                  {safePets.map(pet => (
                    <div key={pet.id} className="pet-card">
                      <div className="pet-header">
                        <div className="pet-photo">
                          {pet.photo_url ? (
                            <img src={pet.photo_url} alt={pet.name} className="pet-photo-img" />
                          ) : (
                            <div className="pet-photo-placeholder">
                              {pet.species === 'dog' ? '🐕' : 
                               pet.species === 'cat' ? '🐱' : 
                               pet.species === 'bird' ? '🦜' : 
                               pet.species === 'rabbit' ? '🐰' : '🐾'}
                            </div>
                          )}
                        </div>
                        <div className="pet-header-right">
                          <div className="pet-status">
                            {pet.hasRecords ? (
                              <span className="status-badge healthy">Con historial</span>
                            ) : (
                              <span className="status-badge new">Nueva</span>
                            )}
                          </div>
                          <button
                            className="pet-delete-btn"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (window.confirm(`¿Estás seguro de que deseas eliminar a ${pet.name}? Esta acción no se puede deshacer.`)) {
                                try {
                                  await deletePet(pet.id);
                                  alert('✅ Mascota eliminada exitosamente');
                                } catch (error) {
                                  alert('❌ Error al eliminar mascota: ' + error.message);
                                }
                              }
                            }}
                            title="Eliminar mascota"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      
                      <div className="pet-info">
                        <h4>{pet.name}</h4>
                        <p className="pet-breed">{pet.breed}</p>
                        <div className="pet-details">
                          <span>Edad: {pet.age} {pet.age === 1 ? 'año' : 'años'}</span>
                          <span>Género: {pet.gender_display || 'No especificado'}</span>
                          <span>Peso: {pet.weight} kg</span>
                        </div>
                      </div>

                      {/* Próximas fechas importantes */}
                      {pet.hasRecords && (
                        <div className="pet-reminders">
                          {pet.next_deworming_date && (
                            <div className={`reminder-item ${getReminderColor(pet.next_deworming_date.days_until)}`}>
                              <span className="reminder-icon">🪱</span>
                              <span className="reminder-text">
                                Próxima desparasitación: {formatDate(pet.next_deworming_date.date)}
                              </span>
                            </div>
                          )}
                          {pet.next_vaccine_date && (
                            <div className={`reminder-item ${getReminderColor(pet.next_vaccine_date.days_until)}`}>
                              <span className="reminder-icon">💉</span>
                              <span className="reminder-text">
                                Próxima vacuna: {formatDate(pet.next_vaccine_date.date)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="pet-actions">
                        {pet.hasRecords ? (
                          <>
                            <button 
                              className="btn-primary"
                              onClick={() => handleViewPetDetail(pet)}
                            >
                              📋 Ver Perfil Completo
                            </button>
                            <button 
                              className="btn-secondary"
                              onClick={() => handleEditPet(pet)}
                            >
                              ✏️ Editar Datos
                            </button>
                            <button 
                              className="btn-secondary"
                              onClick={() => handleGenerateQR(pet)}
                            >
                              🆘 Generar QR de Emergencia
                            </button>
                            <button 
                              className="btn-secondary"
                              onClick={() => handleAddEvent(pet)}
                            >
                              📝 Agregar Evento Médico
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              className="btn-primary"
                              onClick={() => handleViewPetDetail(pet)}
                            >
                              Completar perfil
                            </button>
                            <button 
                              className="btn-secondary"
                              onClick={() => handleEditPet(pet)}
                            >
                              ✏️ Editar Datos
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {showEventModal && selectedPet && (
        <AddHealthRecordModal
          pet={selectedPet}
          onClose={() => setShowEventModal(false)}
          onSubmit={async (eventData) => {
            try {
              await addHealthRecord(selectedPet.id, eventData);
              setShowEventModal(false);
              // Recargar mascotas para actualizar recordatorios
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
    </div>
  );
};

export default OwnerDashboard;
