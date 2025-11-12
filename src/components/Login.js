import React, { useState } from 'react';
import { login, register } from '../services/authService';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [userType, setUserType] = useState('owner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fields = new window.FormData(e.target);
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Login
        const userData = await login(fields.get('email'), fields.get('password'));
        onLogin(userData, userType);
      } else {
        // Registro
        const userData = await register({
          email: fields.get('email'),
          password: fields.get('password'),
          firstName: fields.get('firstName'),
          lastName: fields.get('lastName')
        });
        onLogin(userData, userType);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = (type) => {
    setUserType(type);
    setIsLogin(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <img src="/logo-arkaiv.png" alt="Arkaiv Pets" className="logo-image" />
            <div className="logo-text">
              <h1>ARKAIV PETS</h1>
              <p>Convertimos el amor en prevención</p>
            </div>
          </div>
        </div>

        <div className="login-content">
          {isLogin ? (
            <>
              <h2>Iniciar Sesión</h2>
              <p className="login-subtitle">Accede a tu cuenta para gestionar la salud de tus mascotas</p>
               {error && <div className="error-message">{error}</div>}
              <form onSubmit={handleSubmit} className="login-form">
                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    name='email'
                    placeholder="tu@email.com" 
                    required 
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label>Contraseña</label>
                  <input 
                    type="password" 
                    name='password'
                    placeholder="••••••••" 
                    required 
                    className="form-input"
                  />
                </div>

                <div className="user-type-selector">
                  <label>Acceso como:</label>
                  <div className="type-buttons">
                    <button
                      type="button"
                      className={`type-btn ${userType === 'owner' ? 'active' : ''}`}
                      onClick={() => setUserType('owner')}
                    >
                      🐕 Dueño de Mascota
                    </button>
                    <button
                      type="button"
                      className={`type-btn ${userType === 'veterinarian' ? 'active' : ''}`}
                      onClick={() => setUserType('veterinarian')}
                    >
                      👨‍⚕️ Veterinario
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary login-btn">
                  {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                </button>
              </form>

              <div className="register-options">
                <p>¿No tienes cuenta?</p>
                <div className="register-buttons">
                  <button 
                    className="btn-secondary"
                    onClick={() => handleRegister('owner')}
                  >
                    Registrarse como Dueño
                  </button>
                  <button 
                    className="btn-secondary"
                    onClick={() => handleRegister('veterinarian')}
                  >
                    Registrarse como Veterinario
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <h2>🆕 Registro de {userType === 'owner' ? 'Dueño' : 'Veterinario'} 🆕</h2>
              <p className="login-subtitle">
                {userType === 'owner' 
                  ? 'Únete para proteger la salud de tus mascotas' 
                  : 'Únete para gestionar historiales médicos'
                }
              </p>
              
              {error && <div className="error-message">{error}</div>}
              
              <form onSubmit={handleSubmit} className="login-form">
                <div className="form-group">
                  <label>Nombre</label>
                  <input 
                    type="text" 
                    name="firstName"
                    placeholder="Tu nombre" 
                    required 
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Apellido</label>
                  <input 
                    type="text" 
                    name="lastName"
                    placeholder="Tu apellido" 
                    required 
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    name='email'
                    placeholder="tu@email.com" 
                    required 
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label>Contraseña</label>
                  <input 
                    type="password" 
                    name='password'
                    placeholder="••••••••" 
                    required 
                    minLength="6"
                    className="form-input"
                  />
                </div>

                {userType === 'veterinarian' && (
                  <div className="form-group">
                    <label>Número de licencia veterinaria</label>
                    <input 
                      type="text" 
                      placeholder="Licencia #12345" 
                      required 
                      className="form-input"
                    />
                  </div>
                )}

                <button type="submit" className="btn-primary login-btn" disabled={loading}>
                  {loading ? 'Registrando...' : 'Registrarse'}
                </button>
              </form>

              <div className="back-to-login">
                <button 
                  className="btn-text"
                  onClick={() => setIsLogin(true)}
                >
                  ← Volver al login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
