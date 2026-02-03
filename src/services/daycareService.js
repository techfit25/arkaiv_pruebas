import { authenticatedFetch } from './authService';

// Dashboard de guardería
export const getDaycareDashboard = async () => {
    const response = await authenticatedFetch('/daycare/dashboard/');
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener dashboard');
    }
    return response.json();
};

// Lista de mascotas asignadas
export const getDaycarePets = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.species) params.append('species', filters.species);
    if (filters.search) params.append('search', filters.search);
    
    const url = `/daycare/pets/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener mascotas');
    }
    return response.json();
};

// Detalle de mascota
export const getDaycarePetDetail = async (petId) => {
    const response = await authenticatedFetch(`/daycare/pets/${petId}/`);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener mascota');
    }
    return response.json();
};

// Todos los recordatorios
export const getDaycareReminders = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.days) params.append('days', filters.days);
    if (filters.type) params.append('type', filters.type);
    
    const url = `/daycare/reminders/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener recordatorios');
    }
    return response.json();
};

// Crear asignación
export const createAssignment = async (data) => {
    const response = await authenticatedFetch('/daycare/assignments/', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear asignación');
    }
    return response.json();
};

// Actualizar asignación
export const updateAssignment = async (assignmentId, data) => {
    const response = await authenticatedFetch(`/daycare/assignments/${assignmentId}/`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar asignación');
    }
    return response.json();
};

// Eliminar asignación (desvincular mascota de guardería)
export const deleteAssignment = async (assignmentId) => {
    const response = await authenticatedFetch(`/daycare/assignments/${assignmentId}/`, {
        method: 'DELETE',
    });
    if (!response.ok && response.status !== 204) {
        const error = await response.json();
        throw new Error(error.error || 'Error al eliminar asignación');
    }
    return { success: true };
};

// Lista de guarderías disponibles (para dueños)
export const getAvailableDaycares = async () => {
    const response = await authenticatedFetch('/daycares/');
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener guarderías');
    }
    return response.json();
};


// ============================================
// SERVICIOS Y PRECIOS
// ============================================

// Obtener servicios de la guardería
export const getDaycareServices = async () => {
    const response = await authenticatedFetch('/daycare/services/');
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener servicios');
    }
    return response.json();
};

// Crear servicio
export const createDaycareService = async (data) => {
    const response = await authenticatedFetch('/daycare/services/', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear servicio');
    }
    return response.json();
};

// Actualizar servicio
export const updateDaycareService = async (serviceId, data) => {
    const response = await authenticatedFetch(`/daycare/services/${serviceId}/`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar servicio');
    }
    return response.json();
};

// Eliminar servicio
export const deleteDaycareService = async (serviceId) => {
    const response = await authenticatedFetch(`/daycare/services/${serviceId}/`, {
        method: 'DELETE',
    });
    if (!response.ok && response.status !== 204) {
        const error = await response.json();
        throw new Error(error.error || 'Error al eliminar servicio');
    }
    return { success: true };
};


// ============================================
// CAPACIDAD
// ============================================

// Obtener capacidad
export const getDaycareCapacity = async () => {
    const response = await authenticatedFetch('/daycare/capacity/');
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener capacidad');
    }
    return response.json();
};

// Actualizar capacidad
export const updateDaycareCapacity = async (data) => {
    const response = await authenticatedFetch('/daycare/capacity/', {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar capacidad');
    }
    return response.json();
};


// ============================================
// RESERVAS (GUARDERÍA)
// ============================================

// Obtener reservas de la guardería
export const getDaycareReservations = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.start_date) params.append('start_date', filters.start_date);
    if (filters.end_date) params.append('end_date', filters.end_date);
    
    const url = `/daycare/reservations/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener reservas');
    }
    return response.json();
};

// Crear reserva (desde guardería)
export const createDaycareReservation = async (data) => {
    const response = await authenticatedFetch('/daycare/reservations/', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear reserva');
    }
    return response.json();
};

// Actualizar reserva
export const updateDaycareReservation = async (reservationId, data) => {
    const response = await authenticatedFetch(`/daycare/reservations/${reservationId}/`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar reserva');
    }
    return response.json();
};

// Obtener calendario
export const getDaycareCalendar = async (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    
    const url = `/daycare/calendar/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener calendario');
    }
    return response.json();
};


// ============================================
// CREAR DUEÑOS Y MASCOTAS
// ============================================

// Crear dueño
export const createOwner = async (data) => {
    const response = await authenticatedFetch('/daycare/create-owner/', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear dueño');
    }
    return response.json();
};

// Crear mascota para un dueño
export const createPetForOwner = async (data) => {
    const response = await authenticatedFetch('/daycare/create-pet/', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear mascota');
    }
    return response.json();
};

// Listar dueños
export const getDaycareOwners = async () => {
    const response = await authenticatedFetch('/daycare/owners/');
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener dueños');
    }
    return response.json();
};


// ============================================
// PARA DUEÑOS - DISPONIBILIDAD Y SERVICIOS
// ============================================

// Obtener disponibilidad de una guardería
export const getDaycareAvailability = async (daycareId, startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    
    const url = `/daycares/${daycareId}/availability/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener disponibilidad');
    }
    return response.json();
};

// Obtener servicios públicos de una guardería
export const getDaycarePublicServices = async (daycareId) => {
    const response = await authenticatedFetch(`/daycares/${daycareId}/services/`);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener servicios');
    }
    return response.json();
};

// Obtener reservas del dueño
export const getOwnerReservations = async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    
    const url = `/reservations/${params.toString() ? '?' + params.toString() : ''}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener reservas');
    }
    return response.json();
};

// Crear reserva (desde dueño)
export const createOwnerReservation = async (data) => {
    const response = await authenticatedFetch('/reservations/', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear reserva');
    }
    return response.json();
};
