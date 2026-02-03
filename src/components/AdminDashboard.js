import React, { useState, useEffect } from 'react';
import { getAdminDashboard, getAdminUsers, updateAdminUser, createAdminUser } from '../services/adminService';
import './AdminDashboard.css';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ role: '', search: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadDashboard();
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
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await updateAdminUser(userId, { role: newRole });
      loadUsers();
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

  const renderDashboard = () => (
    <div className="admin-dashboard-content">
      <h2>📊 Panel de Control</h2>
      
      {dashboard && (
        <div className="stats-grid">
          {/* Usuarios */}
          <div className="stat-card primary">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <span className="stat-number">{dashboard.users.total}</span>
              <span className="stat-label">Usuarios Totales</span>
            </div>
            <div className="stat-details">
              <span>🆕 {dashboard.users.new_last_30_days} nuevos (30d)</span>
              <span>✅ {dashboard.users.active} activos</span>
            </div>
          </div>

          {/* Mascotas */}
          <div className="stat-card secondary">
            <div className="stat-icon">🐾</div>
            <div className="stat-info">
              <span className="stat-number">{dashboard.pets.total}</span>
              <span className="stat-label">Mascotas Registradas</span>
            </div>
            <div className="stat-details">
              <span>🐕 {dashboard.pets.by_species?.dog || 0} perros</span>
              <span>🐱 {dashboard.pets.by_species?.cat || 0} gatos</span>
            </div>
          </div>

          {/* Salud */}
          <div className="stat-card accent">
            <div className="stat-icon">💉</div>
            <div className="stat-info">
              <span className="stat-number">{dashboard.health.total_records}</span>
              <span className="stat-label">Registros de Salud</span>
            </div>
            <div className="stat-details">
              <span>💉 {dashboard.health.total_vaccines} vacunas</span>
              <span>🪱 {dashboard.health.total_dewormings} desparasitaciones</span>
            </div>
          </div>

          {/* Alertas */}
          <div className="stat-card warning">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <span className="stat-number">
                {dashboard.health.upcoming_vaccines_7d + dashboard.health.upcoming_dewormings_7d}
              </span>
              <span className="stat-label">Recordatorios (7 días)</span>
            </div>
            <div className="stat-details">
              <span>💉 {dashboard.health.upcoming_vaccines_7d} vacunas</span>
              <span>🪱 {dashboard.health.upcoming_dewormings_7d} desparasit.</span>
            </div>
          </div>
        </div>
      )}

      {/* Distribución de usuarios por rol */}
      {dashboard && (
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
      )}

      {/* Usuarios sin mascotas */}
      {dashboard && dashboard.users.without_pets > 0 && (
        <div className="section-card alert">
          <h3>⚠️ Atención</h3>
          <p>
            <strong>{dashboard.users.without_pets}</strong> usuarios registrados aún no han agregado mascotas.
          </p>
        </div>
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
          <div key={u.id} className={`user-card ${!u.is_active ? 'inactive' : ''}`}>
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
                </div>
              </div>
            </div>

            <div className="user-stats">
              <div className="stat-mini">
                <span className="stat-value">{u.pets_count}</span>
                <span className="stat-label">Mascotas</span>
              </div>
              <div className="stat-mini">
                <span className="stat-value">{u.total_reminders}</span>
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

  const renderCreateModal = () => (
    <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>➕ Crear Nuevo Usuario</h3>
        <CreateUserForm 
          onSuccess={() => {
            setShowCreateModal(false);
            loadUsers();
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
        username: formData.email, // Usar email como username
      });
      alert('✅ Usuario creado exitosamente');
      onSuccess();
    } catch (err) {
      alert('❌ Error: ' + err.message);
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
