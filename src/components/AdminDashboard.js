import React, { useState, useEffect } from 'react';
import { getAdminDashboard, getAdminUsers, updateAdminUser, createAdminUser } from '../services/adminService';
import { API_BASE_URL } from '../constant';
import './AdminDashboard.css';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ role: '', search: '' });
  const [petFilters, setPetFilters] = useState({ species: '', search: '', hasOwner: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);

  useEffect(() => {
    loadDashboard();
    loadAllData();
  }, []);

  useEffect(() => {
    if (activeSection === 'users') {
      loadUsers();
    }
  }, [activeSection, filters]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await getAdminDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAllData = async () => {
    try {
      const [usersData, petsData] = await Promise.all([
        getAdminUsers({}),
        fetchPets()
      ]);
      setUsers(usersData.users || []);
      setPets(petsData || []);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const fetchPets = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/admin/pets/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        return data.pets || [];
      }
      return [];
    } catch {
      return [];
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getAdminUsers(filters);
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await updateAdminUser(userId, { is_active: !currentStatus });
      loadUsers();
      loadAllData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await updateAdminUser(userId, { role: newRole });
      loadUsers();
      loadAllData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'role-admin';
      case 'daycare': return 'role-daycare';
      case 'vet': return 'role-vet';
      default: return 'role-owner';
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

  const getSpeciesLabel = (species) => {
    switch (species) {
      case 'dog': return 'Perro';
      case 'cat': return 'Gato';
      case 'bird': return 'Ave';
      case 'rabbit': return 'Conejo';
      default: return 'Otro';
    }
  };

  // Filtrar mascotas
  const filteredPets = pets.filter(pet => {
    const matchesSpecies = !petFilters.species || pet.species === petFilters.species;
    const matchesSearch = !petFilters.search || 
      pet.name?.toLowerCase().includes(petFilters.search.toLowerCase()) ||
      pet.breed?.toLowerCase().includes(petFilters.search.toLowerCase()) ||
      pet.owner_name?.toLowerCase().includes(petFilters.search.toLowerCase());
    return matchesSpecies && matchesSearch;
  });

  // Usuarios sin mascotas
  const usersWithoutPets = users.filter(u => !u.pets_count || u.pets_count === 0);

  const renderDashboard = () => (
    <div className="admin-dashboard-content">
      <h2>📊 Panel de Control</h2>
      
      {dashboard && (
        <>
          {/* Stats Grid con Cards Expandibles */}
          <div className="stats-grid">
            {/* Usuarios */}
            <div 
              className={`stat-card primary clickable ${expandedCard === 'users' ? 'expanded' : ''}`}
              onClick={() => setExpandedCard(expandedCard === 'users' ? null : 'users')}
            >
              <div className="stat-header">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <span className="stat-number">{dashboard.users.total}</span>
                  <span className="stat-label">Usuarios Totales</span>
                </div>
                <span className="expand-icon">{expandedCard === 'users' ? '▼' : '▶'}</span>
              </div>
              <div className="stat-details">
                <span>🆕 {dashboard.users.new_last_30_days} nuevos (30d)</span>
                <span>✅ {dashboard.users.active} activos</span>
                <span>⚠️ {usersWithoutPets.length} sin mascotas</span>
              </div>
            </div>

            {/* Mascotas */}
            <div 
              className={`stat-card secondary clickable ${expandedCard === 'pets' ? 'expanded' : ''}`}
              onClick={() => setExpandedCard(expandedCard === 'pets' ? null : 'pets')}
            >
              <div className="stat-header">
                <div className="stat-icon">🐾</div>
                <div className="stat-info">
                  <span className="stat-number">{dashboard.pets.total}</span>
                  <span className="stat-label">Mascotas Registradas</span>
                </div>
                <span className="expand-icon">{expandedCard === 'pets' ? '▼' : '▶'}</span>
              </div>
              <div className="stat-details">
                <span>🐕 {dashboard.pets.by_species?.dog || 0} perros</span>
                <span>🐱 {dashboard.pets.by_species?.cat || 0} gatos</span>
                <span>🐰 {dashboard.pets.by_species?.other || 0} otros</span>
              </div>
            </div>

            {/* Salud */}
            <div className="stat-card accent">
              <div className="stat-header">
                <div className="stat-icon">💉</div>
                <div className="stat-info">
                  <span className="stat-number">{dashboard.health.total_records}</span>
                  <span className="stat-label">Registros de Salud</span>
                </div>
              </div>
              <div className="stat-details">
                <span>💉 {dashboard.health.total_vaccines} vacunas</span>
                <span>🪱 {dashboard.health.total_dewormings} desparasitaciones</span>
              </div>
            </div>

            {/* Alertas */}
            <div className="stat-card warning">
              <div className="stat-header">
                <div className="stat-icon">⚠️</div>
                <div className="stat-info">
                  <span className="stat-number">
                    {dashboard.health.upcoming_vaccines_7d + dashboard.health.upcoming_dewormings_7d}
                  </span>
                  <span className="stat-label">Recordatorios (7 días)</span>
                </div>
              </div>
              <div className="stat-details">
                <span>💉 {dashboard.health.upcoming_vaccines_7d} vacunas</span>
                <span>🪱 {dashboard.health.upcoming_dewormings_7d} desparasit.</span>
              </div>
            </div>
          </div>

          {/* Panel Expandido de Usuarios */}
          {expandedCard === 'users' && (
            <div className="expanded-panel users-panel">
              <div className="panel-header">
                <h3>👥 Lista de Usuarios</h3>
                <button className="btn-close" onClick={() => setExpandedCard(null)}>✕</button>
              </div>
              
              <div className="users-quick-list">
                {users.map(u => (
                  <div 
                    key={u.id} 
                    className={`user-quick-item ${u.pets_count === 0 ? 'no-pets' : ''} ${!u.is_active ? 'inactive' : ''}`}
                  >
                    <div className="user-quick-avatar">
                      {u.role === 'daycare' ? '🏠' : u.role === 'vet' ? '🏥' : u.role === 'admin' ? '👑' : '👤'}
                    </div>
                    <div className="user-quick-info">
                      <span className="user-quick-name">{u.full_name || u.username}</span>
                      <span className="user-quick-email">{u.email}</span>
                    </div>
                    <span className={`role-badge ${getRoleColor(u.role)}`}>
                      {u.role_display}
                    </span>
                    <div className="user-quick-pets">
                      {u.pets_count > 0 ? (
                        <span className="pets-count">🐾 {u.pets_count}</span>
                      ) : (
                        <span className="no-pets-badge">⚠️ Sin mascotas</span>
                      )}
                    </div>
                    <select
                      value={u.role}
                      onChange={(e) => { e.stopPropagation(); handleChangeRole(u.id, e.target.value); }}
                      onClick={(e) => e.stopPropagation()}
                      className="role-select-mini"
                    >
                      <option value="owner">Dueño</option>
                      <option value="daycare">Guardería</option>
                      <option value="vet">Veterinaria</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Panel Expandido de Mascotas */}
          {expandedCard === 'pets' && (
            <div className="expanded-panel pets-panel">
              <div className="panel-header">
                <h3>🐾 Lista de Mascotas</h3>
                <button className="btn-close" onClick={() => setExpandedCard(null)}>✕</button>
              </div>
              
              {/* Filtros de mascotas */}
              <div className="pets-filters">
                <input
                  type="text"
                  placeholder="Buscar por nombre, raza o dueño..."
                  value={petFilters.search}
                  onChange={(e) => setPetFilters({...petFilters, search: e.target.value})}
                  onClick={(e) => e.stopPropagation()}
                  className="search-input"
                />
                <select
                  value={petFilters.species}
                  onChange={(e) => setPetFilters({...petFilters, species: e.target.value})}
                  onClick={(e) => e.stopPropagation()}
                  className="filter-select"
                >
                  <option value="">Todas las especies</option>
                  <option value="dog">🐕 Perros</option>
                  <option value="cat">🐱 Gatos</option>
                  <option value="bird">🦜 Aves</option>
                  <option value="rabbit">🐰 Conejos</option>
                  <option value="other">🐾 Otros</option>
                </select>
              </div>

              {/* Tabla de mascotas */}
              <div className="pets-table-container">
                <table className="pets-table">
                  <thead>
                    <tr>
                      <th>Mascota</th>
                      <th>Especie</th>
                      <th>Raza</th>
                      <th>Edad</th>
                      <th>Dueño</th>
                      <th>Estado</th>
                      <th>Chip</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPets.map(pet => (
                      <tr key={pet.id}>
                        <td>
                          <div className="pet-cell">
                            <span className="pet-emoji">{getSpeciesEmoji(pet.species)}</span>
                            <span className="pet-name">{pet.name}</span>
                          </div>
                        </td>
                        <td>{getSpeciesLabel(pet.species)}</td>
                        <td>{pet.breed || '-'}</td>
                        <td>{pet.age || '-'}</td>
                        <td>
                          <span className="owner-name">{pet.owner_name || 'Sin dueño'}</span>
                        </td>
                        <td>
                          <span className={`status-pill ${pet.status || 'active'}`}>
                            {pet.status === 'active' ? '✓ Activo' : pet.status === 'lost' ? '⚠️ Perdido' : '✓ Activo'}
                          </span>
                        </td>
                        <td>
                          {pet.has_chip ? (
                            <span className="chip-yes">✓ Sí</span>
                          ) : (
                            <span className="chip-no">✗ No</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredPets.length === 0 && (
                  <div className="no-results">No se encontraron mascotas con esos filtros</div>
                )}
              </div>
              <div className="table-footer">
                Mostrando {filteredPets.length} de {pets.length} mascotas
              </div>
            </div>
          )}

          {/* Distribución de usuarios por rol */}
          <div className="section-card">
            <h3>👥 Distribución por Rol</h3>
            <div className="role-distribution">
              <div className="role-item owner">
                <span className="role-count">{dashboard.users.by_role?.owner || 0}</span>
                <span className="role-name">Dueños</span>
              </div>
              <div className="role-item daycare">
                <span className="role-count">{dashboard.users.by_role?.daycare || 0}</span>
                <span className="role-name">Guarderías</span>
              </div>
              <div className="role-item vet">
                <span className="role-count">{dashboard.users.by_role?.vet || 0}</span>
                <span className="role-name">Veterinarias</span>
              </div>
              <div className="role-item admin">
                <span className="role-count">{dashboard.users.by_role?.admin || 0}</span>
                <span className="role-name">Admins</span>
              </div>
            </div>
          </div>

          {/* Usuarios sin mascotas - Destacado */}
          {usersWithoutPets.length > 0 && (
            <div className="section-card alert">
              <h3>⚠️ Usuarios sin Mascotas ({usersWithoutPets.length})</h3>
              <p className="alert-description">
                Estos usuarios se registraron pero aún no han agregado ninguna mascota:
              </p>
              <div className="users-without-pets-grid">
                {usersWithoutPets.slice(0, 10).map(u => (
                  <div key={u.id} className="user-no-pet-card">
                    <div className="user-avatar-small">
                      {u.role === 'admin' ? '👑' : '👤'}
                    </div>
                    <div className="user-no-pet-info">
                      <span className="name">{u.full_name || u.username}</span>
                      <span className="email">{u.email}</span>
                      <span className={`role-badge small ${getRoleColor(u.role)}`}>
                        {u.role_display}
                      </span>
                    </div>
                  </div>
                ))}
                {usersWithoutPets.length > 10 && (
                  <div className="more-users">
                    +{usersWithoutPets.length - 10} más...
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderUsers = () => (
    <div className="admin-users-content">
      <div className="users-header">
        <h2>👥 Gestión de Usuarios</h2>
        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
          ➕ Crear Usuario
        </button>
      </div>

      {/* Filtros */}
      <div className="filters-bar">
        <input
          type="text"
          placeholder="Buscar por nombre o email..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="search-input"
        />
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="filter-select"
        >
          <option value="">Todos los roles</option>
          <option value="owner">Dueños</option>
          <option value="daycare">Guarderías</option>
          <option value="vet">Veterinarias</option>
          <option value="admin">Administradores</option>
        </select>
      </div>

      {/* Lista de usuarios */}
      <div className="users-list">
        {users.map(u => (
          <div key={u.id} className={`user-card ${!u.is_active ? 'inactive' : ''} ${u.pets_count === 0 ? 'no-pets-highlight' : ''}`}>
            <div className="user-main">
              <div className="user-avatar">
                {u.role === 'daycare' ? '🏠' : u.role === 'vet' ? '🏥' : u.role === 'admin' ? '👑' : '👤'}
              </div>
              <div className="user-info">
                <h4>{u.full_name || u.username}</h4>
                <p className="user-email">{u.email}</p>
                <div className="user-meta">
                  <span className={`role-badge ${getRoleColor(u.role)}`}>
                    {u.role_display}
                  </span>
                  <span className={`status-badge ${u.is_active ? 'active' : 'inactive'}`}>
                    {u.is_active ? '✅ Activo' : '❌ Inactivo'}
                  </span>
                  {u.pets_count === 0 && (
                    <span className="status-badge warning">⚠️ Sin mascotas</span>
                  )}
                </div>
              </div>
            </div>

            <div className="user-stats">
              <div className={`stat-mini ${u.pets_count === 0 ? 'warning' : ''}`}>
                <span className="stat-value">{u.pets_count}</span>
                <span className="stat-label">Mascotas</span>
              </div>
              <div className="stat-mini">
                <span className="stat-value">{u.total_reminders || 0}</span>
                <span className="stat-label">Recordatorios</span>
              </div>
              {u.upcoming_reminders_7d > 0 && (
                <div className="stat-mini urgent">
                  <span className="stat-value">{u.upcoming_reminders_7d}</span>
                  <span className="stat-label">Urgentes</span>
                </div>
              )}
            </div>

            {/* Mascotas del usuario */}
            {u.pets && u.pets.length > 0 && (
              <div className="user-pets">
                {u.pets.slice(0, 3).map(pet => (
                  <div key={pet.id} className="mini-pet">
                    <span className="pet-emoji">{getSpeciesEmoji(pet.species)}</span>
                    <span className="pet-name">{pet.name}</span>
                    {pet.has_health_records && <span className="check">✓</span>}
                  </div>
                ))}
                {u.pets.length > 3 && (
                  <span className="more-pets">+{u.pets.length - 3} más</span>
                )}
              </div>
            )}

            <div className="user-actions">
              <select
                value={u.role}
                onChange={(e) => handleChangeRole(u.id, e.target.value)}
                className="role-select"
              >
                <option value="owner">Dueño</option>
                <option value="daycare">Guardería</option>
                <option value="vet">Veterinaria</option>
                <option value="admin">Admin</option>
              </select>
              <button
                className={`btn-toggle ${u.is_active ? 'active' : ''}`}
                onClick={() => handleToggleUserStatus(u.id, u.is_active)}
              >
                {u.is_active ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPets = () => (
    <div className="admin-pets-content">
      <div className="pets-header">
        <h2>🐾 Gestión de Mascotas</h2>
        <span className="pets-count-badge">{pets.length} mascotas</span>
      </div>

      {/* Filtros */}
      <div className="filters-bar">
        <input
          type="text"
          placeholder="Buscar por nombre, raza o dueño..."
          value={petFilters.search}
          onChange={(e) => setPetFilters({...petFilters, search: e.target.value})}
          className="search-input"
        />
        <select
          value={petFilters.species}
          onChange={(e) => setPetFilters({...petFilters, species: e.target.value})}
          className="filter-select"
        >
          <option value="">Todas las especies</option>
          <option value="dog">🐕 Perros</option>
          <option value="cat">🐱 Gatos</option>
          <option value="bird">🦜 Aves</option>
          <option value="rabbit">🐰 Conejos</option>
          <option value="other">🐾 Otros</option>
        </select>
      </div>

      {/* Tabla de mascotas */}
      <div className="pets-table-container full">
        <table className="pets-table">
          <thead>
            <tr>
              <th>Mascota</th>
              <th>Especie</th>
              <th>Raza</th>
              <th>Género</th>
              <th>Edad</th>
              <th>Peso</th>
              <th>Dueño</th>
              <th>Estado</th>
              <th>Chip</th>
            </tr>
          </thead>
          <tbody>
            {filteredPets.map(pet => (
              <tr key={pet.id}>
                <td>
                  <div className="pet-cell">
                    {pet.photo ? (
                      <img src={pet.photo} alt={pet.name} className="pet-photo-mini" />
                    ) : (
                      <span className="pet-emoji">{getSpeciesEmoji(pet.species)}</span>
                    )}
                    <span className="pet-name">{pet.name}</span>
                  </div>
                </td>
                <td>{getSpeciesLabel(pet.species)}</td>
                <td>{pet.breed || '-'}</td>
                <td>{pet.gender === 'male' ? '♂️ Macho' : pet.gender === 'female' ? '♀️ Hembra' : '-'}</td>
                <td>{pet.age || '-'}</td>
                <td>{pet.weight ? `${pet.weight} kg` : '-'}</td>
                <td>
                  <span className="owner-name">{pet.owner_name || 'Sin dueño'}</span>
                </td>
                <td>
                  <span className={`status-pill ${pet.status || 'active'}`}>
                    {pet.status === 'active' ? '✓ Activo' : pet.status === 'lost' ? '⚠️ Perdido' : '✓ Activo'}
                  </span>
                </td>
                <td>
                  {pet.has_chip ? (
                    <span className="chip-yes">✓ {pet.chip_number || 'Sí'}</span>
                  ) : (
                    <span className="chip-no">✗ No</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredPets.length === 0 && (
          <div className="no-results">No se encontraron mascotas con esos filtros</div>
        )}
      </div>
      <div className="table-footer">
        Mostrando {filteredPets.length} de {pets.length} mascotas
      </div>
    </div>
  );

  const renderCreateModal = () => (
    <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>➕ Crear Nuevo Usuario</h3>
        <CreateUserForm 
          onSuccess={() => {
            setShowCreateModal(false);
            loadUsers();
            loadAllData();
          }}
          onCancel={() => setShowCreateModal(false)}
        />
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🛡️ Arkaiv Admin</h1>
            <span className="admin-badge">Administrador</span>
          </div>
          <div className="header-right">
            <span className="user-name">{user.name}</span>
            <button className="btn-logout" onClick={onLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className="admin-layout">
        <nav className="admin-sidebar">
          <button
            className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveSection('dashboard')}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-label">Dashboard</span>
          </button>
          <button
            className={`nav-item ${activeSection === 'users' ? 'active' : ''}`}
            onClick={() => setActiveSection('users')}
          >
            <span className="nav-icon">👥</span>
            <span className="nav-label">Usuarios</span>
          </button>
          <button
            className={`nav-item ${activeSection === 'pets' ? 'active' : ''}`}
            onClick={() => setActiveSection('pets')}
          >
            <span className="nav-icon">🐾</span>
            <span className="nav-label">Mascotas</span>
          </button>
          <button
            className={`nav-item ${activeSection === 'reminders' ? 'active' : ''}`}
            onClick={() => setActiveSection('reminders')}
          >
            <span className="nav-icon">🔔</span>
            <span className="nav-label">Recordatorios</span>
          </button>
        </nav>

        <main className="admin-main">
          {loading && <div className="loading">Cargando...</div>}
          {error && <div className="error">{error}</div>}
          
          {!loading && activeSection === 'dashboard' && renderDashboard()}
          {!loading && activeSection === 'users' && renderUsers()}
          {!loading && activeSection === 'pets' && renderPets()}
        </main>
      </div>

      {showCreateModal && renderCreateModal()}
    </div>
  );
};

// Componente para crear usuario
const CreateUserForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'owner',
    phone: '',
    business_name: '',
    business_phone: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createAdminUser({
        ...formData,
        username: formData.email,
      });
      alert('Usuario creado exitosamente');
      onSuccess();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="create-user-form">
      <div className="form-row">
        <div className="form-group">
          <label>Nombre *</label>
          <input
            type="text"
            value={formData.first_name}
            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Apellido *</label>
          <input
            type="text"
            value={formData.last_name}
            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label>Email *</label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div className="form-group">
        <label>Contraseña *</label>
        <input
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
          minLength={6}
        />
      </div>

      <div className="form-group">
        <label>Rol *</label>
        <select
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
        >
          <option value="owner">Dueño</option>
          <option value="daycare">Guardería</option>
          <option value="vet">Veterinaria</option>
          <option value="admin">Administrador</option>
        </select>
      </div>

      <div className="form-group">
        <label>Teléfono</label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />
      </div>

      {(formData.role === 'daycare' || formData.role === 'vet') && (
        <>
          <div className="form-group">
            <label>Nombre del Negocio</label>
            <input
              type="text"
              value={formData.business_name}
              onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Teléfono del Negocio</label>
            <input
              type="tel"
              value={formData.business_phone}
              onChange={(e) => setFormData({ ...formData, business_phone: e.target.value })}
            />
          </div>
        </>
      )}

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creando...' : 'Crear Usuario'}
        </button>
      </div>
    </form>
  );
};

export default AdminDashboard;
