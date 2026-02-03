import { authenticatedFetch } from './authService';

// Dashboard de admin
export const getAdminDashboard = async () => {
    const response = await authenticatedFetch('/admin/dashboard/');
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener dashboard');
    }
    return response.json();
};

// Lista de usuarios
export const getAdminUsers = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.role) params.append('role', filters.role);
    if (filters.search) params.append('search', filters.search);
    
    const url = `/admin/users/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener usuarios');
    }
    return response.json();
};

// Detalle de usuario
export const getAdminUserDetail = async (userId) => {
    const response = await authenticatedFetch(`/admin/users/${userId}/`);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener usuario');
    }
    return response.json();
};

// Crear usuario
export const createAdminUser = async (userData) => {
    const response = await authenticatedFetch('/admin/users/create/', {
        method: 'POST',
        body: JSON.stringify(userData),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear usuario');
    }
    return response.json();
};

// Actualizar usuario
export const updateAdminUser = async (userId, userData) => {
    const response = await authenticatedFetch(`/admin/users/${userId}/update/`, {
        method: 'PUT',
        body: JSON.stringify(userData),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar usuario');
    }
    return response.json();
};

// Eliminar/desactivar usuario
export const deleteAdminUser = async (userId) => {
    const response = await authenticatedFetch(`/admin/users/${userId}/delete/`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al eliminar usuario');
    }
    return response.json();
};

// Todos los recordatorios
export const getAdminReminders = async (days = 30) => {
    const response = await authenticatedFetch(`/admin/reminders/?days=${days}`);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener recordatorios');
    }
    return response.json();
};

// Lista de mascotas (admin)
export const getAdminPets = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.species) params.append('species', filters.species);
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    
    const url = `/admin/pets/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener mascotas');
    }
    return response.json();
};
