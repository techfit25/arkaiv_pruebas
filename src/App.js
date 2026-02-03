import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import OwnerDashboard from './components/OwnerDashboard';
import AdminDashboard from './components/AdminDashboard';
import DaycareDashboard from './components/DaycareDashboard';
import EmergencyView from './components/EmergencyView';
import { DataProvider } from './components/DataManager';

function App() {
  const [user, setUser] = useState(null);
  const [, setUserType] = useState(null); // Used for localStorage only
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verificar si hay usuario guardado al cargar la app
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedUserRole = localStorage.getItem('userRole');
    
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        const role = savedUserRole || parsedUser.role || 'owner';
        
        setUser(parsedUser);
        setUserType(role);
        setUserRole(role);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('userType');
        localStorage.removeItem('userRole');
      }
    }
    
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    const role = userData.role || 'owner';
    
    const userObj = {
      id: userData.id,
      name: userData.full_name || `${userData.first_name} ${userData.last_name}`.trim(),
      email: userData.email,
      username: userData.username,
      role: role,
      role_display: userData.role_display || 'Dueño',
      is_admin: userData.is_admin || false,
      is_daycare: userData.is_daycare || false,
      is_vet: userData.is_vet || false,
      is_owner: userData.is_owner !== false,
      business_name: userData.business_name || null,
      phone: userData.phone || null,
    };
    
    setUser(userObj);
    setUserType(role);
    setUserRole(role);
    
    // Guardar en localStorage
    localStorage.setItem('user', JSON.stringify(userObj));
    localStorage.setItem('userType', role);
    localStorage.setItem('userRole', role);
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    localStorage.removeItem('userRole');
    setUser(null);
    setUserType(null);
    setUserRole(null);
  };

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100dvh',
        gap: '16px',
        background: 'linear-gradient(135deg, #1B3A52 0%, #2D4E68 100%)',
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          border: '4px solid rgba(212, 175, 122, 0.3)',
          borderTopColor: '#D4AF7A',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span style={{ 
          fontSize: '18px', 
          fontWeight: '600',
          color: '#EFE4D1',
          letterSpacing: '0.5px'
        }}>
          Cargando Arkaiv...
        </span>
      </div>
    );
  }

  // Renderizar el dashboard correcto según el rol
  const renderDashboard = () => {
    if (!user) return <Navigate to="/" replace />;
    
    // Usar el rol del usuario directamente
    const effectiveRole = userRole || user.role || 'owner';
    
    switch (effectiveRole) {
      case 'admin':
        return <AdminDashboard user={user} onLogout={handleLogout} />;
      case 'daycare':
        return <DaycareDashboard user={user} onLogout={handleLogout} />;
      case 'vet':
        return <OwnerDashboard user={user} onLogout={handleLogout} />;
      default:
        return <OwnerDashboard user={user} onLogout={handleLogout} />;
    }
  };

  return (
    <DataProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route 
              path="/" 
              element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />} 
            />
            <Route 
              path="/dashboard" 
              element={renderDashboard()} 
            />
            <Route 
              path="/admin" 
              element={user && userRole === 'admin' ? <AdminDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/daycare" 
              element={user && userRole === 'daycare' ? <DaycareDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/owner" 
              element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/" replace />} 
            />
            {/* Ruta pública de emergencia - NO requiere autenticación */}
            <Route 
              path="/emergency/:petId" 
              element={<EmergencyView />} 
            />
            {/* Capturar cualquier otra ruta */}
            <Route 
              path="*" 
              element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/" replace />} 
            />
          </Routes>
        </div>
      </Router>
    </DataProvider>
  );
}

export default App;
