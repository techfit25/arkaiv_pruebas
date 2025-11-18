import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE_URL } from '../constant';
import './EmergencyView.css';

const EmergencyView = () => {
  const { petId } = useParams();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEmergencyData = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/pets/${petId}/emergency/`);
        
        if (!response.ok) {
          throw new Error('No se pudo cargar la información');
        }
        
        const data = await response.json();
        setPet(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEmergencyData();
  }, [petId]);

  if (loading) {
    return (
      <div className="emergency-view loading">
        <div className="spinner"></div>
        <p>Cargando información de emergencia...</p>
      </div>
    );
  }

  if (error || !pet) {
    return (
      <div className="emergency-view error">
        <h2>⚠️ Error</h2>
        <p>{error || 'Mascota no encontrada'}</p>
      </div>
    );
  }

  const primaryContact = pet.emergency_contacts?.find(c => c.is_primary) || pet.emergency_contacts?.[0];
  const primaryVet = pet.veterinarians?.find(v => v.is_primary) || pet.veterinarians?.[0];

  return (
    <div className="emergency-view">
      <div className="emergency-header">
        <div className="emergency-logo">
          <div className="logo-icon">🐾</div>
          <div className="logo-text">
            <h1>ARKAIV PETS</h1>
            <p>Información de Emergencia</p>
          </div>
        </div>
      </div>

      <div className="emergency-content">
        <div className="emergency-card">
          <div className="pet-header-section">
            <div className="pet-photo-emergency">
              {pet.photo_url ? (
                <img src={pet.photo_url} alt={pet.name} className="emergency-pet-img" />
              ) : (
                <div className="pet-icon-large">
                  {pet.species === 'dog' ? '🐕' : 
                   pet.species === 'cat' ? '🐈' : 
                   pet.species === 'bird' ? '🦜' : 
                   pet.species === 'rabbit' ? '🐰' : '🐾'}
                </div>
              )}
            </div>
            <div className="pet-basic-info">
              <h2>{pet.name}</h2>
              <p className="pet-species">{pet.species_display}</p>
              <p className="pet-breed">{pet.breed}</p>
            </div>
          </div>

          <div className="info-sections">
            <div className="info-section basic">
              <h3>📋 Información Básica</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Nombre:</span>
                  <span className="value">{pet.name}</span>
                </div>
                <div className="info-item">
                  <span className="label">Especie:</span>
                  <span className="value">{pet.species_display}</span>
                </div>
                <div className="info-item">
                  <span className="label">Raza:</span>
                  <span className="value">{pet.breed || 'No especificada'}</span>
                </div>
                <div className="info-item">
                  <span className="label">Género:</span>
                  <span className="value">{pet.gender_display}</span>
                </div>
                {pet.age && (
                  <div className="info-item">
                    <span className="label">Edad:</span>
                    <span className="value">{pet.age} años</span>
                  </div>
                )}
                {pet.weight && (
                  <div className="info-item">
                    <span className="label">Peso:</span>
                    <span className="value">{pet.weight} kg</span>
                  </div>
                )}
                {pet.chip_number && (
                  <div className="info-item">
                    <span className="label">Chip:</span>
                    <span className="value">✅ {pet.chip_number}</span>
                  </div>
                )}
              </div>
            </div>

            {primaryContact && (
              <div className="info-section emergency-contact">
                <h3>📞 Contacto de Emergencia</h3>
                <div className="contact-card">
                  <p className="contact-name">
                    <strong>{primaryContact.name}</strong>
                    {primaryContact.is_primary && <span className="badge">Principal</span>}
                  </p>
                  <p className="contact-phone">
                    <a href={`tel:${primaryContact.phone}`}>📱 {primaryContact.phone}</a>
                  </p>
                  <p className="contact-relationship">{primaryContact.relationship}</p>
                </div>
              </div>
            )}

            {primaryVet && (
              <div className="info-section veterinarian">
                <h3>🏥 Veterinario</h3>
                <div className="vet-card">
                  <p className="vet-name"><strong>{primaryVet.name}</strong></p>
                  {primaryVet.clinic && <p className="vet-clinic">🏥 {primaryVet.clinic}</p>}
                  {primaryVet.phone && (
                    <p className="vet-phone">
                      <a href={`tel:${primaryVet.phone}`}>📱 {primaryVet.phone}</a>
                    </p>
                  )}
                  {primaryVet.address && <p className="vet-address">📍 {primaryVet.address}</p>}
                </div>
              </div>
            )}

            {pet.allergies && pet.allergies.length > 0 && (
              <div className="info-section allergies alert">
                <h3>⚠️ Alergias Importantes</h3>
                <div className="allergies-list">
                  {pet.allergies.map((allergy, index) => (
                    <div key={index} className={`allergy-item severity-${allergy.severity}`}>
                      <div className="allergy-header">
                        <strong>{allergy.name}</strong>
                        <span className={`severity-badge ${allergy.severity}`}>
                          {allergy.severity === 'mild' && '🟢 Leve'}
                          {allergy.severity === 'moderate' && '🟡 Moderada'}
                          {allergy.severity === 'severe' && '🔴 Severa'}
                        </span>
                      </div>
                      {allergy.description && <p className="allergy-desc">{allergy.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {pet.last_health_record && (
              <div className="info-section health">
                <h3>🩺 Última Consulta Médica</h3>
                <div className="health-info">
                  <p><strong>Fecha:</strong> {new Date(pet.last_health_record.date).toLocaleDateString('es-ES')}</p>
                  <p><strong>Veterinario:</strong> {pet.last_health_record.veterinarian}</p>
                  {pet.last_health_record.diagnosis && (
                    <p><strong>Diagnóstico:</strong> {pet.last_health_record.diagnosis}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="emergency-footer">
            <div className="footer-info">
              <p>🚨 <strong>En caso de emergencia</strong></p>
              <p>Contacta inmediatamente al contacto de emergencia o veterinario listado arriba.</p>
            </div>
            <div className="powered-by">
              <p>Información proporcionada por <strong>ARKAIV PETS</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyView;

