import { API_BASE_URL } from '../constant.js';

export const login = async (email, password) => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: email,
                password: password
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Credenciales inválidas');
        }

        const data = await response.json();
        
        if (data.token) {
            localStorage.setItem('jwtToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('userRole', data.user.role || 'owner');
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
                username: userData.email,
                email: userData.email,
                password: userData.password,
                first_name: userData.firstName,
                last_name: userData.lastName || '',
                role: userData.role || 'owner',
                phone: userData.phone || '',
                // Datos de negocio para daycare/vet
                business_name: userData.businessName || '',
                business_address: userData.businessAddress || '',
                business_phone: userData.businessPhone || '',
                business_email: userData.businessEmail || '',
                business_description: userData.businessDescription || '',
                opening_hours: userData.openingHours || '',
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al registrar usuario');
        }

        const data = await response.json();
        
        if (data.token) {
            localStorage.setItem('jwtToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('userRole', data.user.role || 'owner');
            return data.user;
        }
      
        throw new Error('No se recibió token');
    } catch (error) {
        throw error;
    }
}

export const getToken = () => {
    return localStorage.getItem('jwtToken');
};

export const getUserRole = () => {
    return localStorage.getItem('userRole') || 'owner';
};

export const isAuthenticated = () => {
    const token = getToken();
    return !!token;
};

export const isAdmin = () => {
    return getUserRole() === 'admin';
};

export const isDaycare = () => {
    return getUserRole() === 'daycare';
};

export const isVet = () => {
    return getUserRole() === 'vet';
};

export const isOwner = () => {
    return getUserRole() === 'owner';
};

export const logout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userType');
};

export const authenticatedFetch = async (url, options = {}) => {
    const token = getToken();
    
    const defaultHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`,
    };

    // Si es FormData, no incluir Content-Type
    if (options.body instanceof FormData) {
        delete defaultHeaders['Content-Type'];
    }

    const finalOptions = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    const response = await fetch(`${API_BASE_URL}${url}`, finalOptions);
    
    if (response.status === 401) {
        logout();
        window.location.href = '/';
        throw new Error('Token expirado');
    }

    return response;
};
