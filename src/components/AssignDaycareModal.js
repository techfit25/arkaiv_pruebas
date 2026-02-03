import React, { useState, useEffect } from 'react';
import { getAvailableDaycares, createAssignment, deleteAssignment } from '../services/daycareService';
import './Modal.css';

const AssignDaycareModal = ({ pet, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('current'); // 'current' o 'new'
  const [daycares, setDaycares] = useState([]);
  const [selectedDaycare, setSelectedDaycare] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    notes: '',
    can_view_medical: true,
    can_add_records: false,
    can_view_owner: true,
  });

  // Asignaciones actuales de la mascota
  const currentAssignments = pet.daycare_assignments || [];

  useEffect(() => {
    loadDaycares();
  }, []);

  const loadDaycares = async () => {
    try {
      setLoading(true);
      const data = await getAvailableDaycares();
      // Filtrar las guarderías ya asignadas
      const assignedIds = currentAssignments.map(a => a.daycare_id);
      const availableDaycares = (data.daycares || []).filter(d => !assignedIds.includes(d.id));
      setDaycares(availableDaycares);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async (assignmentId, daycareName) => {
    if (!window.confirm(`¿Estás seguro de desvincular a ${pet.name} de ${daycareName}?`)) {
      return;
    }

    setSubmitting(true);
    try {
      await deleteAssignment(assignmentId);
      alert('✅ Mascota desvinculada exitosamente');
      onSuccess && onSuccess();
      onClose();
    } catch (err) {
      alert('❌ Error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDaycare) {
      alert('Por favor selecciona una guardería');
      return;
    }

    setSubmitting(true);
    try {
      await createAssignment({
        pet_id: pet.id,
        daycare_id: selectedDaycare.id,
        ...formData,
      });
      alert('✅ Mascota asignada a la guardería exitosamente');
      onSuccess && onSuccess();
      onClose();
    } catch (err) {
      alert('❌ Error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🏠 Gestionar Guarderías</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="pet-info-banner">
            <span className="pet-emoji">
              {pet.species === 'dog' ? '🐕' : pet.species === 'cat' ? '🐱' : '🐾'}
            </span>
            <div>
              <strong>{pet.name}</strong>
              <p>{pet.breed}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="daycare-tabs">
            <button 
              className={`tab-btn ${activeTab === 'current' ? 'active' : ''}`}
              onClick={() => setActiveTab('current')}
            >
              🏠 Mis Guarderías ({currentAssignments.length})
            </button>
            <button 
              className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`}
              onClick={() => setActiveTab('new')}
            >
              ➕ Agregar Nueva
            </button>
          </div>

          {/* Tab: Guarderías Actuales */}
          {activeTab === 'current' && (
            <div className="current-assignments">
              {currentAssignments.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">🏠</span>
                  <h3>{pet.name} no está en ninguna guardería</h3>
                  <p>Vincula a tu mascota con una guardería para que puedan cuidarla</p>
                  <button className="btn-primary" onClick={() => setActiveTab('new')}>
                    ➕ Agregar Guardería
                  </button>
                </div>
              ) : (
                <>
                  <p className="assignments-info">
                    {pet.name} está vinculado/a a {currentAssignments.length} guardería(s). 
                    Puedes desvincular si ya no necesitas el servicio.
                  </p>
                  <div className="assignments-list">
                    {currentAssignments.map((assignment, idx) => (
                      <div key={idx} className="assignment-card">
                        <div className="assignment-main">
                          <span className="daycare-icon">🏠</span>
                          <div className="assignment-info">
                            <h4>{assignment.daycare_name}</h4>
                            {assignment.daycare_phone && (
                              <p className="phone">📞 {assignment.daycare_phone}</p>
                            )}
                            {assignment.daycare_address && (
                              <p className="address">📍 {assignment.daycare_address}</p>
                            )}
                            <p className="status">
                              <span className={`status-badge ${assignment.status || 'active'}`}>
                                {assignment.status === 'active' ? '✅ Activo' : assignment.status}
                              </span>
                            </p>
                          </div>
                        </div>
                        <div className="assignment-actions">
                          {assignment.daycare_phone && (
                            <a href={`tel:${assignment.daycare_phone}`} className="btn-call">
                              📞 Llamar
                            </a>
                          )}
                          <button 
                            className="btn-unassign"
                            onClick={() => handleUnassign(assignment.id, assignment.daycare_name)}
                            disabled={submitting}
                          >
                            {submitting ? '...' : '❌ Desvincular'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="btn-add-more" onClick={() => setActiveTab('new')}>
                    ➕ Agregar otra guardería
                  </button>
                </>
              )}
            </div>
          )}

          {/* Tab: Agregar Nueva */}
          {activeTab === 'new' && (
            <>
              {loading && <div className="loading-state">Cargando guarderías...</div>}
              
              {error && <div className="error-state">{error}</div>}

              {!loading && daycares.length === 0 && (
                <div className="empty-state">
                  <span className="empty-icon">🏠</span>
                  <h3>No hay más guarderías disponibles</h3>
                  <p>{currentAssignments.length > 0 
                    ? 'Tu mascota ya está vinculada a todas las guarderías disponibles.' 
                    : 'Aún no hay guarderías registradas en el sistema.'}</p>
                </div>
              )}

              {!loading && daycares.length > 0 && (
            <form onSubmit={handleSubmit}>
              <div className="section-title">Selecciona una guardería</div>
              
              <div className="daycares-list">
                {daycares.map(daycare => (
                  <div 
                    key={daycare.id}
                    className={`daycare-card ${selectedDaycare?.id === daycare.id ? 'selected' : ''}`}
                    onClick={() => setSelectedDaycare(daycare)}
                  >
                    <div className="daycare-icon">🏠</div>
                    <div className="daycare-info">
                      <h4>{daycare.business_name}</h4>
                      {daycare.business_address && <p className="address">📍 {daycare.business_address}</p>}
                      {daycare.business_phone && <p className="phone">📞 {daycare.business_phone}</p>}
                      {daycare.opening_hours && <p className="hours">🕐 {daycare.opening_hours}</p>}
                      <p className="pets-count">🐾 {daycare.pets_count} mascotas bajo cuidado</p>
                    </div>
                    {selectedDaycare?.id === daycare.id && (
                      <span className="selected-badge">✓</span>
                    )}
                  </div>
                ))}
              </div>

              {selectedDaycare && (
                <>
                  <div className="section-title">Configuración de la asignación</div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Fecha de inicio *</label>
                      <input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Fecha de fin (opcional)</label>
                      <input
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Notas para la guardería</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      placeholder="Indicaciones especiales, horarios, etc."
                      rows={3}
                    />
                  </div>

                  <div className="section-title">Permisos</div>
                  
                  <div className="permissions-list">
                    <label className="permission-item">
                      <input
                        type="checkbox"
                        checked={formData.can_view_medical}
                        onChange={(e) => setFormData({...formData, can_view_medical: e.target.checked})}
                      />
                      <span className="permission-text">
                        <strong>Ver historial médico</strong>
                        <small>Vacunas, desparasitaciones, alergias</small>
                      </span>
                    </label>

                    <label className="permission-item">
                      <input
                        type="checkbox"
                        checked={formData.can_view_owner}
                        onChange={(e) => setFormData({...formData, can_view_owner: e.target.checked})}
                      />
                      <span className="permission-text">
                        <strong>Ver mis datos de contacto</strong>
                        <small>Teléfono y email para emergencias</small>
                      </span>
                    </label>

                    <label className="permission-item">
                      <input
                        type="checkbox"
                        checked={formData.can_add_records}
                        onChange={(e) => setFormData({...formData, can_add_records: e.target.checked})}
                      />
                      <span className="permission-text">
                        <strong>Agregar registros de salud</strong>
                        <small>Permitir a la guardería agregar registros</small>
                      </span>
                    </label>
                  </div>
                </>
              )}

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={!selectedDaycare || submitting}
                >
                  {submitting ? 'Asignando...' : '🏠 Asignar a Guardería'}
                </button>
              </div>
            </form>
              )}
            </>
          )}
        </div>
      </div>

      <style>{`
        .daycare-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
          border-bottom: 1px solid #eee;
          padding-bottom: 8px;
        }

        .daycare-tabs .tab-btn {
          background: none;
          border: none;
          padding: 10px 16px;
          cursor: pointer;
          font-size: 14px;
          border-radius: 8px;
          transition: all 0.2s;
          color: #666;
        }

        .daycare-tabs .tab-btn:hover {
          background: #f0f0f0;
        }

        .daycare-tabs .tab-btn.active {
          background: #667eea;
          color: white;
        }

        .current-assignments {
          padding: 10px 0;
        }

        .assignments-info {
          color: #666;
          font-size: 14px;
          margin-bottom: 16px;
        }

        .assignments-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .assignment-card {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 16px;
          background: #f8f9fa;
          border-radius: 12px;
          border: 1px solid #eee;
        }

        .assignment-main {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .assignment-info h4 {
          margin: 0 0 8px;
          font-size: 16px;
        }

        .assignment-info p {
          margin: 4px 0;
          font-size: 13px;
          color: #666;
        }

        .assignment-info .status-badge {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .assignment-info .status-badge.active {
          background: #e8f5e9;
          color: #27ae60;
        }

        .assignment-actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .btn-call {
          display: inline-block;
          padding: 8px 12px;
          background: #e3f2fd;
          color: #1976d2;
          border-radius: 6px;
          text-decoration: none;
          font-size: 13px;
          text-align: center;
        }

        .btn-unassign {
          padding: 8px 12px;
          background: #ffebee;
          color: #e74c3c;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
        }

        .btn-unassign:hover {
          background: #ffcdd2;
        }

        .btn-add-more {
          width: 100%;
          padding: 12px;
          margin-top: 16px;
          background: #f0f4ff;
          color: #667eea;
          border: 1px dashed #667eea;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        .btn-add-more:hover {
          background: #e8eeff;
        }

        .pet-info-banner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: var(--bg-hover);
          border-radius: var(--radius-md);
          margin-bottom: 20px;
        }
        
        .pet-info-banner .pet-emoji {
          font-size: 40px;
        }
        
        .pet-info-banner strong {
          font-size: 18px;
          display: block;
        }
        
        .pet-info-banner p {
          margin: 0;
          color: var(--text-muted);
          font-size: 14px;
        }
        
        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 20px 0 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .daycares-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 300px;
          overflow-y: auto;
        }
        
        .daycare-card {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          background: white;
          border: 2px solid var(--border-color);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
          position: relative;
        }
        
        .daycare-card:hover {
          border-color: var(--primary);
        }
        
        .daycare-card.selected {
          border-color: var(--primary);
          background: var(--primary-pale);
        }
        
        .daycare-icon {
          font-size: 32px;
          flex-shrink: 0;
        }
        
        .daycare-info h4 {
          margin: 0 0 8px 0;
          font-size: 16px;
          color: var(--text-primary);
        }
        
        .daycare-info p {
          margin: 4px 0;
          font-size: 13px;
          color: var(--text-secondary);
        }
        
        .daycare-info .pets-count {
          color: var(--primary);
          font-weight: 600;
        }
        
        .selected-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 24px;
          height: 24px;
          background: var(--primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: bold;
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        
        .permissions-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .permission-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          background: var(--bg-light);
          border-radius: var(--radius-sm);
          cursor: pointer;
        }
        
        .permission-item input[type="checkbox"] {
          width: 20px;
          height: 20px;
          margin-top: 2px;
          accent-color: var(--primary);
        }
        
        .permission-text {
          display: flex;
          flex-direction: column;
        }
        
        .permission-text strong {
          font-size: 14px;
          color: var(--text-primary);
        }
        
        .permission-text small {
          font-size: 12px;
          color: var(--text-muted);
        }
        
        .loading-state, .error-state, .empty-state {
          text-align: center;
          padding: 40px 20px;
        }
        
        .empty-state .empty-icon {
          font-size: 48px;
          display: block;
          margin-bottom: 12px;
        }
        
        .empty-state h3 {
          margin: 0 0 8px 0;
        }
        
        .empty-state p {
          margin: 0;
          color: var(--text-muted);
        }
        
        @media (max-width: 500px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AssignDaycareModal;
