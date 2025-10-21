import { API_BASE_URL } from '../constant.js';

export const login = async (email, password) => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: email, // Django acepta email como username
                password: password
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Credenciales inválidas');
        }

        const data = await response.json();
        
        if (data.token) {
            // Guardar el token y datos del usuario
            localStorage.setItem('jwtToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            return data.user;
        }
      
        throw new Error('No se recibió token');
    } catch (error) {
        throw error;
    }
}

export const register = async (userData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: userData.email, // Usar email como username
                email: userData.email,
                password: userData.password,
                first_name: userData.firstName,
                last_name: userData.lastName || '',
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al registrar usuario');
        }

        const data = await response.json();
        
        if (data.token) {
            // Guardar el token y datos del usuario
            localStorage.setItem('jwtToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            return data.user;
        }
      
        throw new Error('No se recibió token');
    } catch (error) {
        throw error;
    }
}

// Función para obtener el token almacenado
export const getToken = () => {
    return localStorage.getItem('jwtToken');
};

// Función para verificar si el usuario está autenticado
export const isAuthenticated = () => {
    const token = getToken();
    return !!token;
};

// Función para cerrar sesión
export const logout = () => {
    localStorage.removeItem('jwtToken');
    //localStorage.removeItem('user');
};

// Función para hacer peticiones autenticadas
export const authenticatedFetch = async (url, options = {}) => {
    const token = getToken();
    
    const defaultOptions = {
        headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        },
        ...options,
    };

    const response = await fetch(`${API_BASE_URL}${url}`, defaultOptions);
    
    // Si el token expiró, redirigir al login
    if (response.status === 401) {
        logout();
        window.location.href = '/login';
        throw new Error('Token expirado');
    }

    return response;
};