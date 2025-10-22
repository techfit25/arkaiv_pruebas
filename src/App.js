import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import OwnerDashboard from './components/OwnerDashboard';
import EmergencyView from './components/EmergencyView';
import { DataProvider } from './components/DataManager';

function App() {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verificar si hay usuario guardado al cargar la app
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedUserType = localStorage.getItem('userType');
    
    if (savedUser && savedUserType) {
      try {
        setUser(JSON.parse(savedUser));
        setUserType(savedUserType);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('userType');
      }
    }
    
    setIsLoading(false);
  }, []);

  const handleLogin = (userData, type) => {
    const userObj = {
      id: userData.id,
      name: userData.full_name || `${userData.first_name} ${userData.last_name}`.trim(),
      email: userData.email,
      username: userData.username
    };
    
    setUser(userObj);
    setUserType(type);
    
    // Guardar en localStorage
    localStorage.setItem('user', JSON.stringify(userObj));
    localStorage.setItem('userType', type);
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    setUser(null);
    setUserType(null);
  };

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#667eea'
      }}>
        Cargando...
      </div>
    );
  }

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
              element={user ? <OwnerDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" replace />} 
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

