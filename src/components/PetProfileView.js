import React, { useState, useEffect } from 'react';
import './PetProfileView.css';
import AddVeterinarianModal from './AddVeterinarianModal';
import AddFeedingModal from './AddFeedingModal';
import AddAllergyModal from './AddAllergyModal';
import AddVaccineModal from './AddVaccineModal';
import AddDewormingModal from './AddDewormingModal';
import AddHealthRecordModal from './AddHealthRecordModal';
import AddEmergencyContactModal from './AddEmergencyContactModal';
import EmergencyQRModal from './EmergencyQRModal';
import { useData } from './DataManager';
import { API_BASE_URL } from '../constant';

const PetProfileView = ({ pet: initialPet, onBack, onEdit }) => {
  const [activeTab, setActiveTab] = useState('info');
  const [showVetModal, setShowVetModal] = useState(false);
  const [showFeedingModal, setShowFeedingModal] = useState(false);
  const [showAllergyModal, setShowAllergyModal] = useState(false);
  const [showVaccineModal, setShowVaccineModal] = useState(false);
  const [showDewormingModal, setShowDewormingModal] = useState(false);
  const [showHealthRecordModal, setShowHealthRecordModal] = useState(false);
  const [showEmergencyContactModal, setShowEmergencyContactModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [pet, setPet] = useState(initialPet);
  
  const { addVeterinarian, addFeedingInfo, addAllergy, addVaccineRecord, addDewormingRecord, addHealthRecord, addEmergencyContact } = useData();
  
  // Función para recargar los datos de la mascota
  const reloadPetData = async () => {
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await fetch(`${API_BASE_URL}/pets/${pet.id}/`, {
        headers: {
          'Authorization': `Token ${token}`
        }
      });
      
      if (response.ok) {
        const updatedPet = await response.json();
        setPet(updatedPet);
        console.log('Mascota recargada:', updatedPet);
      }
    } catch (error) {
      console.error('Error recargando mascota:', error);
    }
  };
  
  // Cargar datos al montar el componente
  useEffect(() => {
    reloadPetData();
  }, [initialPet.id]); // Recargar cuando cambie el ID de la mascota
  
  // Función para eliminar veterinario
  const handleDeleteVeterinarian = async (vetId) => {
    if (!window.confirm('¿Estás seguro de eliminar este veterinario?')) return;
    
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await fetch(`${API_BASE_URL}/veterinarians/${vetId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Token ${token}`
        }
      });
      
      if (response.ok) {
        await reloadPetData();
        alert('✅ Veterinario eliminado exitosamente');
      }
    } catch (error) {
      alert('❌ Error al eliminar veterinario: ' + error.message);
    }
  };
  
  // Función para eliminar información de alimentación
  const handleDeleteFeeding = async (feedingId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta información?')) return;
    
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await fetch(`${API_BASE_URL}/feeding-info/${feedingId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Token ${token}`
        }
      });
      
      if (response.ok) {
        await reloadPetData();
        alert('✅ Información eliminada exitosamente');
      }
    } catch (error) {
      alert('❌ Error al eliminar información: ' + error.message);
    }
  };
  
  // Función para eliminar alergia
  const handleDeleteAllergy = async (allergyId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta alergia?')) return;
    
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await fetch(`${API_BASE_URL}/allergies/${allergyId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Token ${token}`
        }
      });
      
      if (response.ok) {
        await reloadPetData();
        alert('✅ Alergia eliminada exitosamente');
      }
    } catch (error) {
      alert('❌ Error al eliminar alergia: ' + error.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No registrado';
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getSpeciesEmoji = (species) => {
    const emojis = {
      'dog': '🐕',
      'cat': '🐱',
      'bird': '🦜',
      'rabbit': '🐰',
      'other': '🐾'
    };
    return emojis[species] || '🐾';
  };

  const getFoodTypeLabel = (foodType) => {
    const labels = {
      'dry_food': 'Alimento Seco (Croquetas)',
      'wet_food': 'Alimento Húmedo (Latas/Sobres)',
      'raw_diet': 'Dieta BARF/Cruda',
      'homemade': 'Comida Casera',
      'mixed': 'Mixta',
      'prescription': 'Dieta Prescrita',
      'other': 'Otro'
    };
    return labels[foodType] || foodType;
  };

  const getFrequencyLabel = (frequency) => {
    const labels = {
      'once_daily': '1 vez al día',
      'twice_daily': '2 veces al día',
      'three_times_daily': '3 veces al día',
      'free_feeding': 'Libre acceso',
      'other': 'Otra'
    };
    return labels[frequency] || frequency;
  };

  const getSpecialtyLabel = (specialty) => {
    const labels = {
      'general': 'Medicina General',
      'surgery': 'Cirugía',
      'dentistry': 'Odontología',
      'dermatology': 'Dermatología',
      'cardiology': 'Cardiología',
      'ophthalmology': 'Oftalmología',
      'neurology': 'Neurología',
      'oncology': 'Oncología',
      'emergency': 'Emergencias',
      'other': 'Otra'
    };
    return labels[specialty] || specialty;
  };

  // Handlers para los modales
  const handleAddVeterinarian = async (data) => {
    try {
      await addVeterinarian(pet.id, data);
      setShowVetModal(false);
      await reloadPetData(); // Recargar datos de la mascota
      alert('✅ Veterinario agregado exitosamente');
    } catch (error) {
      alert('❌ Error al agregar veterinario: ' + error.message);
    }
  };

  const handleAddFeeding = async (data) => {
    try {
      await addFeedingInfo(pet.id, data);
      setShowFeedingModal(false);
      await reloadPetData(); // Recargar datos de la mascota
      alert('✅ Información de alimentación agregada exitosamente');
    } catch (error) {
      alert('❌ Error al agregar información de alimentación: ' + error.message);
    }
  };

  const handleAddAllergy = async (data) => {
    try {
      await addAllergy(pet.id, data);
      setShowAllergyModal(false);
      await reloadPetData(); // Recargar datos de la mascota
      alert('✅ Alergia registrada exitosamente');
    } catch (error) {
      alert('❌ Error al registrar alergia: ' + error.message);
    }
  };

  const handleAddVaccine = async (data) => {
    try {
      await addVaccineRecord(pet.id, data);
      setShowVaccineModal(false);
      await reloadPetData();
      alert('✅ Vacuna registrada exitosamente');
    } catch (error) {
      alert('❌ Error al registrar vacuna: ' + error.message);
    }
  };

  const handleAddDeworming = async (data) => {
    try {
      await addDewormingRecord(pet.id, data);
      setShowDewormingModal(false);
      await reloadPetData();
      alert('✅ Desparasitación registrada exitosamente');
    } catch (error) {
      alert('❌ Error al registrar desparasitación: ' + error.message);
    }
  };

  const handleAddHealthRecord = async (data) => {
    try {
      await addHealthRecord(pet.id, data);
      setShowHealthRecordModal(false);
      await reloadPetData();
      alert('✅ Consulta médica registrada exitosamente');
    } catch (error) {
      alert('❌ Error al registrar consulta: ' + error.message);
    }
  };

  const handleAddEmergencyContact = async (data) => {
    try {
      await addEmergencyContact(pet.id, data);
      setShowEmergencyContactModal(false);
      await reloadPetData();
      alert('✅ Contacto de emergencia agregado exitosamente');
    } catch (error) {
      alert('❌ Error al agregar contacto: ' + error.message);
    }
  };

  const handleDeleteEmergencyContact = async (contactId) => {
    if (!window.confirm('¿Estás seguro de eliminar este contacto?')) return;
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await fetch(`${API_BASE_URL}/emergency-contacts/${contactId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Token ${token}` }
      });
      if (response.ok) {
        await reloadPetData();
        alert('✅ Contacto eliminado exitosamente');
      }
    } catch (error) {
      alert('❌ Error al eliminar contacto: ' + error.message);
    }
  };

  return (
    <div className="pet-profile-view">
      {/* Header */}
      <div className="profile-header">
        <button className="btn-back" onClick={onBack}>
          ← Volver al Dashboard
        </button>
        {onEdit && (
          <button className="btn-edit" onClick={() => onEdit(pet)}>
            ✏️ Editar Mascota
          </button>
        )}
      </div>

      {/* Pet Info Card */}
      <div className="pet-info-card">
        <div className="pet-photo-large">
          {pet.photo_url ? (
            <img src={pet.photo_url} alt={pet.name} className="pet-photo-img-large" />
          ) : (
            <div className="pet-photo-placeholder-large">
              {getSpeciesEmoji(pet.species)}
            </div>
          )}
        </div>
        
        <div className="pet-details">
          <h1>{pet.name}</h1>
          <p className="pet-species">{pet.species_display}</p>
          
          <div className="pet-info-grid">
            <div className="info-item">
              <span className="info-label">Raza</span>
              <span className="info-value">{pet.breed || 'No especificada'}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Género</span>
              <span className="info-value">{pet.gender_display}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Edad</span>
              <span className="info-value">{pet.age ? `${pet.age} años` : 'No registrada'}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Peso</span>
              <span className="info-value">{pet.weight} kg</span>
            </div>
            
            {pet.chip_number && (
              <div className="info-item">
                <span className="info-label">Chip</span>
                <span className="info-value">✅ {pet.chip_number}</span>
              </div>
            )}
            
            <div className="info-item">
              <span className="info-label">Estado</span>
              <span className={`status-badge ${pet.status}`}>
                {pet.status_display}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`tab ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          📋 Información General
        </button>
        <button
          className={`tab ${activeTab === 'medical' ? 'active' : ''}`}
          onClick={() => setActiveTab('medical')}
        >
          💉 Historial Médico
        </button>
        <button
          className={`tab ${activeTab === 'emergency' ? 'active' : ''}`}
          onClick={() => setActiveTab('emergency')}
        >
          🚨 Emergencia
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'info' && (
          <div className="info-tab">
            <div className="section">
              <h3>🏥 Veterinario Principal</h3>
              {pet.veterinarians && pet.veterinarians.length > 0 ? (
                <div className="data-list">
                  {pet.veterinarians.map((vet, index) => (
                    <div key={index} className="data-item">
                      <div className="data-item-header">
                        <div>
                          <strong>{vet.name}</strong>
                          {vet.is_primary && <span className="badge primary">Principal</span>}
                        </div>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteVeterinarian(vet.id)}
                          title="Eliminar veterinario"
                        >
                          🗑️
                        </button>
                      </div>
                      {vet.clinic && <p>🏥 {vet.clinic}</p>}
                      {vet.phone && <p>📞 {vet.phone}</p>}
                      {vet.email && <p>📧 {vet.email}</p>}
                      {vet.specialty && <p>🔬 {getSpecialtyLabel(vet.specialty)}</p>}
                      {vet.address && <p>📍 {vet.address}</p>}
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowVetModal(true)}>
                    ➕ Agregar Otro Veterinario
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay veterinario asignado</p>
                  <button className="btn-primary" onClick={() => setShowVetModal(true)}>
                    ➕ Agregar Veterinario
                  </button>
                </div>
              )}
            </div>

            <div className="section">
              <h3>🍖 Información de Alimentación</h3>
              {pet.feeding_info && pet.feeding_info.length > 0 ? (
                <div className="data-list">
                  {pet.feeding_info.map((feeding, index) => (
                    <div key={index} className="data-item">
                      <div className="data-item-header">
                        <div>
                          <strong>{getFoodTypeLabel(feeding.food_type)}</strong>
                          {feeding.is_active && <span className="badge active">Activo</span>}
                        </div>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteFeeding(feeding.id)}
                          title="Eliminar información"
                        >
                          🗑️
                        </button>
                      </div>
                      {feeding.brand && <p>🏷️ Marca: {feeding.brand}</p>}
                      <p>📏 Cantidad: {feeding.quantity}</p>
                      <p>⏰ Frecuencia: {getFrequencyLabel(feeding.frequency)}</p>
                      {feeding.special_notes && (
                        <p className="notes">📝 {feeding.special_notes}</p>
                      )}
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowFeedingModal(true)}>
                    ➕ Agregar Más Información
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay información de alimentación registrada</p>
                  <button className="btn-primary" onClick={() => setShowFeedingModal(true)}>
                    ➕ Agregar Info de Alimentación
                  </button>
                </div>
              )}
            </div>

            <div className="section">
              <h3>⚠️ Alergias</h3>
              {pet.allergies && pet.allergies.length > 0 ? (
                <div className="data-list">
                  {pet.allergies.map((allergy, index) => (
                    <div key={index} className={`data-item allergy-${allergy.severity}`}>
                      <div className="data-item-header">
                        <div>
                          <strong>{allergy.name}</strong>
                          <span className={`badge severity-${allergy.severity}`}>
                            {allergy.severity === 'mild' && '🟢 Leve'}
                            {allergy.severity === 'moderate' && '🟡 Moderada'}
                            {allergy.severity === 'severe' && '🔴 Severa'}
                          </span>
                        </div>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteAllergy(allergy.id)}
                          title="Eliminar alergia"
                        >
                          🗑️
                        </button>
                      </div>
                      {allergy.description && <p>{allergy.description}</p>}
                      {allergy.discovered_date && (
                        <p className="date">📅 Descubierta: {formatDate(allergy.discovered_date)}</p>
                      )}
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowAllergyModal(true)}>
                    ➕ Registrar Otra Alergia
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay alergias registradas</p>
                  <button className="btn-primary" onClick={() => setShowAllergyModal(true)}>
                    ➕ Registrar Alergia
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'medical' && (
          <div className="medical-tab">
            {/* Vacunas */}
            <div className="section">
              <h3>💉 Vacunas</h3>
              {pet.vaccine_records && pet.vaccine_records.length > 0 ? (
                <div className="data-list">
                  {pet.vaccine_records.map((vaccine, index) => (
                    <div key={index} className="data-item">
                      <div className="data-item-header">
                        <div>
                          <strong>{vaccine.vaccine_name}</strong>
                          {vaccine.has_booster && <span className="badge active">Con refuerzos</span>}
                        </div>
                      </div>
                      <p>📅 Aplicada: {formatDate(vaccine.date_administered)}</p>
                      {vaccine.booster_1_date && (
                        <p>💉 1er Refuerzo: {formatDate(vaccine.booster_1_date)}</p>
                      )}
                      {vaccine.booster_2_date && (
                        <p>💉 2do Refuerzo: {formatDate(vaccine.booster_2_date)}</p>
                      )}
                      <p>👨‍⚕️ {vaccine.veterinarian}</p>
                      {vaccine.notes && <p className="notes">📝 {vaccine.notes}</p>}
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowVaccineModal(true)}>
                    ➕ Registrar Otra Vacuna
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay vacunas registradas</p>
                  <button className="btn-primary" onClick={() => setShowVaccineModal(true)}>
                    ➕ Registrar Vacuna
                  </button>
                </div>
              )}
            </div>

            {/* Desparasitaciones */}
            <div className="section">
              <h3>🪱 Desparasitaciones</h3>
              {pet.deworming_records && pet.deworming_records.length > 0 ? (
                <div className="data-list">
                  {pet.deworming_records.map((deworming, index) => (
                    <div key={index} className="data-item">
                      <div className="data-item-header">
                        <div>
                          <strong>{deworming.product_name}</strong>
                        </div>
                      </div>
                      <p>📅 Aplicada: {formatDate(deworming.date_administered)}</p>
                      <p>📆 Próxima: {formatDate(deworming.next_due_date)}</p>
                      <p>👨‍⚕️ {deworming.veterinarian}</p>
                      {deworming.notes && <p className="notes">📝 {deworming.notes}</p>}
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowDewormingModal(true)}>
                    ➕ Registrar Otra Desparasitación
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay desparasitaciones registradas</p>
                  <button className="btn-primary" onClick={() => setShowDewormingModal(true)}>
                    ➕ Registrar Desparasitación
                  </button>
                </div>
              )}
            </div>

            {/* Consultas Médicas */}
            <div className="section">
              <h3>📋 Consultas Médicas</h3>
              {pet.health_records && pet.health_records.length > 0 ? (
                <div className="data-list">
                  {pet.health_records.map((record, index) => (
                    <div key={index} className="data-item">
                      <div className="data-item-header">
                        <div>
                          <strong>{record.record_type === 'consultation' ? 'Consulta General' : 
                                  record.record_type === 'treatment' ? 'Tratamiento' :
                                  record.record_type === 'surgery' ? 'Cirugía' :
                                  record.record_type === 'test' ? 'Examen/Análisis' : 'Otro'}</strong>
                          <span className="badge">{formatDate(record.date)}</span>
                        </div>
                      </div>
                      <p>👨‍⚕️ {record.veterinarian}</p>
                      <p><strong>Motivo:</strong> {record.description}</p>
                      {record.diagnosis && <p><strong>Diagnóstico:</strong> {record.diagnosis}</p>}
                      {record.treatment && <p><strong>Tratamiento:</strong> {record.treatment}</p>}
                      {record.medications && <p><strong>Medicamentos:</strong> {record.medications}</p>}
                      {record.cost && <p><strong>Costo:</strong> ${record.cost}</p>}
                      {record.notes && <p className="notes">📝 {record.notes}</p>}
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowHealthRecordModal(true)}>
                    ➕ Registrar Otra Consulta
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay consultas registradas</p>
                  <button className="btn-primary" onClick={() => setShowHealthRecordModal(true)}>
                    ➕ Registrar Consulta
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'emergency' && (
          <div className="emergency-tab">
            {/* Contactos de Emergencia */}
            <div className="section">
              <h3>📞 Contactos de Emergencia</h3>
              {pet.emergency_contacts && pet.emergency_contacts.length > 0 ? (
                <div className="data-list">
                  {pet.emergency_contacts.map((contact, index) => (
                    <div key={index} className="data-item">
                      <div className="data-item-header">
                        <div>
                          <strong>{contact.name}</strong>
                          {contact.is_primary && <span className="badge primary">Principal</span>}
                        </div>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteEmergencyContact(contact.id)}
                          title="Eliminar contacto"
                        >
                          🗑️
                        </button>
                      </div>
                      <p>📞 {contact.phone}</p>
                      <p>👤 {contact.relationship}</p>
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={() => setShowEmergencyContactModal(true)}>
                    ➕ Agregar Otro Contacto
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No hay contactos de emergencia registrados</p>
                  <button className="btn-primary" onClick={() => setShowEmergencyContactModal(true)}>
                    ➕ Agregar Contacto
                  </button>
                </div>
              )}
            </div>

            {/* Código QR de Emergencia */}
            <div className="section">
              <h3>🆘 Código QR de Emergencia</h3>
              <div className="qr-section">
                <p>Genera un código QR con la información de emergencia de {pet.name}. Cualquier persona que lo escanee podrá ver información de contacto y médica importante.</p>
                <div className="qr-preview-info">
                  <div className="qr-info-item">
                    <span className="qr-icon">✅</span>
                    <span>Información básica de {pet.name}</span>
                  </div>
                  {pet.emergency_contacts && pet.emergency_contacts.length > 0 && (
                    <div className="qr-info-item">
                      <span className="qr-icon">✅</span>
                      <span>{pet.emergency_contacts.length} contacto(s) de emergencia</span>
                    </div>
                  )}
                  {pet.veterinarians && pet.veterinarians.length > 0 && (
                    <div className="qr-info-item">
                      <span className="qr-icon">✅</span>
                      <span>Información del veterinario</span>
                    </div>
                  )}
                  {pet.allergies && pet.allergies.length > 0 && (
                    <div className="qr-info-item">
                      <span className="qr-icon">⚠️</span>
                      <span>{pet.allergies.length} alergia(s) importante(s)</span>
                    </div>
                  )}
                </div>
                <button className="btn-primary btn-large" onClick={() => setShowQRModal(true)}>
                  🔲 Generar QR de Emergencia
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modales */}
      {showVetModal && (
        <AddVeterinarianModal
          pet={pet}
          onClose={() => setShowVetModal(false)}
          onSubmit={handleAddVeterinarian}
        />
      )}

      {showFeedingModal && (
        <AddFeedingModal
          pet={pet}
          onClose={() => setShowFeedingModal(false)}
          onSubmit={handleAddFeeding}
        />
      )}

      {showAllergyModal && (
        <AddAllergyModal
          pet={pet}
          onClose={() => setShowAllergyModal(false)}
          onSubmit={handleAddAllergy}
        />
      )}

      {showVaccineModal && (
        <AddVaccineModal
          pet={pet}
          onClose={() => setShowVaccineModal(false)}
          onSubmit={handleAddVaccine}
        />
      )}

      {showDewormingModal && (
        <AddDewormingModal
          pet={pet}
          onClose={() => setShowDewormingModal(false)}
          onSubmit={handleAddDeworming}
        />
      )}

      {showHealthRecordModal && (
        <AddHealthRecordModal
          pet={pet}
          onClose={() => setShowHealthRecordModal(false)}
          onSubmit={handleAddHealthRecord}
        />
      )}

      {showEmergencyContactModal && (
        <AddEmergencyContactModal
          pet={pet}
          onClose={() => setShowEmergencyContactModal(false)}
          onSubmit={handleAddEmergencyContact}
        />
      )}

      {showQRModal && (
        <EmergencyQRModal
          pet={pet}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
};

export default PetProfileView;
