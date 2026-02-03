import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authenticatedFetch } from '../services/authService';
import { API_BASE_URL } from '../constant';

// Contexto para gestión de datos
const DataContext = createContext();

// Hook personalizado para usar el contexto
const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData debe ser usado dentro de un DataProvider');
  }
  return context;
};

// Proveedor del contexto
const DataProvider = ({ children }) => {
  const [pets, setPets] = useState([]); // Inicia vacío
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadPetsFromBackend = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      
      // Si no hay token, no intentar cargar mascotas
      if (!token) {
        console.log('No hay token, inicializando con array vacío');
        setPets([]);
        setLoading(false);
        return;
      }
      
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const response = await fetch(`${API_BASE_URL}/pets/`, {
        headers
      });
      
      if (response.ok) {
        const data = await response.json();
        // Si el backend devuelve un objeto con 'results', usar results, sino usar data directamente
        const petsArray = Array.isArray(data) ? data : (data.results || []);
        setPets(petsArray);
        console.log('Mascotas cargadas:', petsArray.length);
        console.log('Datos de mascotas:', petsArray);
      } else {
        console.log('No hay mascotas en el backend o error:', response.status);
        setPets([]);
      }
    } catch (error) {
      console.error('Error cargando mascotas:', error);
      setPets([]);
      setError('Error al cargar mascotas');
    } finally {
      setLoading(false);
    }
  }, []); // Sin dependencias, la función es estable

  // Cargar mascotas del backend al inicializar y cuando cambie el token
  useEffect(() => {
    const token = localStorage.getItem('jwtToken');
    if (token) {
      loadPetsFromBackend();
    }
    
    // Agregar listener para cambios en localStorage (login/logout)
    const handleStorageChange = (e) => {
      if (e.key === 'jwtToken' && e.newValue) {
        loadPetsFromBackend();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadPetsFromBackend]);

  // Funciones CRUD para mascotas
  const addPet = async (petData, photoFile = null) => {
    setLoading(true);
    setError(null);
    
    console.log('🐾 Iniciando registro de mascota:', petData);
    
    try {
      // NOTA: No enviamos 'owner' porque el backend lo asigna automáticamente desde el usuario autenticado
      const token = localStorage.getItem('jwtToken');
      
      // Preparar FormData para enviar archivos
      const formData = new FormData();
      formData.append('name', petData.name);
      formData.append('species', petData.species);
      formData.append('breed', petData.breed || '');
      formData.append('gender', petData.gender);
      formData.append('weight', parseFloat(petData.weight) || 0);
      formData.append('has_chip', !!petData.chip_number);
      formData.append('chip_number', petData.chip_number || '');
      
      if (petData.birth_date) {
        formData.append('birth_date', petData.birth_date);
      }
      
      if (petData.blood_type) {
        formData.append('blood_type', petData.blood_type);
      }
      
      // Agregar foto si existe
      if (photoFile) {
        formData.append('photo', photoFile);
        console.log('📷 Foto incluida en la petición:', {
          name: photoFile.name,
          type: photoFile.type,
          size: photoFile.size
        });
      } else {
        console.log('⚠️ No hay archivo de foto para subir');
      }

      console.log('📤 Enviando datos al backend');
      
      // Debug: Mostrar contenido del FormData
      for (let pair of formData.entries()) {
        if (pair[1] instanceof File) {
          console.log(`  ${pair[0]}: [File] ${pair[1].name} (${pair[1].type}, ${pair[1].size} bytes)`);
        } else {
          console.log(`  ${pair[0]}: ${pair[1]}`);
        }
      }
      const headers = {
        'Authorization': `Token ${token}`
        // No incluir Content-Type, el navegador lo establecerá automáticamente con el boundary correcto
      };

      const response = await fetch(`${API_BASE_URL}/pets/`, {
        method: 'POST',
        headers,
        body: formData
      });

      console.log('📡 Respuesta del servidor:', response.status);

      if (response.ok) {
        const newPet = await response.json();
        console.log('✅ Mascota registrada exitosamente:', newPet);
        // Recargar todas las mascotas desde el backend
        await loadPetsFromBackend();
        return newPet;
      } else {
        const errorData = await response.json();
        console.error('❌ Error del servidor:', errorData);
        throw new Error(errorData.detail || 'Error al crear mascota');
      }
    } catch (error) {
      console.error('❌ Error al agregar mascota:', error);
      setError(error.message);
      alert('Error al registrar mascota: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updatePet = async (id, petData, photoFile = null) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      
      // Preparar FormData para enviar archivos
      const formData = new FormData();
      formData.append('name', petData.name);
      formData.append('species', petData.species);
      formData.append('breed', petData.breed || '');
      formData.append('gender', petData.gender);
      formData.append('weight', parseFloat(petData.weight) || 0);
      formData.append('has_chip', !!petData.chip_number);
      formData.append('chip_number', petData.chip_number || '');
      
      if (petData.birth_date) {
        formData.append('birth_date', petData.birth_date);
      }
      
      if (petData.blood_type) {
        formData.append('blood_type', petData.blood_type);
      }
      
      // Agregar foto si existe
      if (photoFile) {
        formData.append('photo', photoFile);
        console.log('📷 Foto incluida en la actualización:', {
          name: photoFile.name,
          type: photoFile.type,
          size: photoFile.size
        });
      } else {
        console.log('⚠️ No hay archivo de foto nuevo para subir');
      }
      
      // Debug: Mostrar contenido del FormData
      for (let pair of formData.entries()) {
        if (pair[1] instanceof File) {
          console.log(`  ${pair[0]}: [File] ${pair[1].name} (${pair[1].type}, ${pair[1].size} bytes)`);
        } else {
          console.log(`  ${pair[0]}: ${pair[1]}`);
        }
      }

      const headers = {
        'Authorization': `Token ${token}`
        // No incluir Content-Type, el navegador lo establecerá automáticamente con el boundary correcto
      };

      const response = await fetch(`${API_BASE_URL}/pets/${id}/`, {
        method: 'PATCH',
        headers,
        body: formData
      });

      if (response.ok) {
        const updatedPet = await response.json();
        console.log('✅ Mascota actualizada exitosamente:', updatedPet);
        await loadPetsFromBackend();
        return updatedPet;
      } else {
        const errorData = await response.json();
        console.error('❌ Error del servidor al actualizar:', errorData);
        const errorMsg = errorData.detail || JSON.stringify(errorData) || 'Error al actualizar mascota';
        throw new Error(errorMsg);
      }
    } catch (error) {
      console.error('❌ Error al actualizar mascota:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deletePet = async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Authorization': `Token ${token}`
      };

      const response = await fetch(`${API_BASE_URL}/pets/${id}/`, {
        method: 'DELETE',
        headers
      });

      if (response.ok || response.status === 204) {
        console.log('✅ Mascota eliminada exitosamente');
        await loadPetsFromBackend();
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Error al eliminar mascota');
      }
    } catch (error) {
      console.error('❌ Error al eliminar mascota:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Veterinarios
  const addVeterinarian = async (petId, vetData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        name: vetData.name,
        clinic: vetData.clinic || '',
        phone: vetData.phone,
        email: vetData.email || '',
        address: vetData.address || '',
        specialty: vetData.specialty || '',
        is_primary: vetData.isPrimary || false
      };

      const response = await fetch(`${API_BASE_URL}/veterinarians/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newVet = await response.json();
        console.log('✅ Veterinario agregado exitosamente:', newVet);
        await loadPetsFromBackend(); // Recargar mascotas
        return newVet;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al agregar veterinario');
      }
    } catch (error) {
      console.error('❌ Error al agregar veterinario:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Alergias
  const addAllergy = async (petId, allergyData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        name: allergyData.name,
        description: allergyData.description || '',
        severity: allergyData.severity,
        discovered_date: allergyData.discoveredDate
      };

      const response = await fetch(`${API_BASE_URL}/allergies/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newAllergy = await response.json();
        console.log('✅ Alergia registrada exitosamente:', newAllergy);
        await loadPetsFromBackend(); // Recargar mascotas
        return newAllergy;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al registrar alergia');
      }
    } catch (error) {
      console.error('❌ Error al registrar alergia:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Información de Alimentación
  const addFeedingInfo = async (petId, feedingData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        food_type: feedingData.foodType,
        brand: feedingData.brand || '',
        quantity: feedingData.quantity,
        frequency: feedingData.frequency,
        special_notes: feedingData.specialNotes || '',
        is_active: true
      };

      const response = await fetch(`${API_BASE_URL}/feeding-info/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newFeeding = await response.json();
        console.log('✅ Información de alimentación agregada exitosamente:', newFeeding);
        await loadPetsFromBackend(); // Recargar mascotas
        return newFeeding;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al agregar información de alimentación');
      }
    } catch (error) {
      console.error('❌ Error al agregar alimentación:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Vacunas
  const addVaccineRecord = async (petId, vaccineData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        vaccine_name: vaccineData.vaccineName,
        date_administered: vaccineData.dateAdministered,
        has_booster: vaccineData.hasBooster,
        booster_1_date: vaccineData.booster1Date || null,
        booster_2_date: vaccineData.booster2Date || null,
        veterinarian: vaccineData.veterinarian,
        notes: vaccineData.notes || ''
      };

      const response = await fetch(`${API_BASE_URL}/vaccine-records/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newVaccine = await response.json();
        console.log('✅ Vacuna registrada exitosamente:', newVaccine);
        await loadPetsFromBackend();
        return newVaccine;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al registrar vacuna');
      }
    } catch (error) {
      console.error('❌ Error al registrar vacuna:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Desparasitación
  const addDewormingRecord = async (petId, dewormingData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        product_name: dewormingData.productName,
        date_administered: dewormingData.dateAdministered,
        next_due_date: dewormingData.nextDueDate,
        veterinarian: dewormingData.veterinarian,
        notes: dewormingData.notes || ''
      };

      const response = await fetch(`${API_BASE_URL}/deworming-records/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newDeworming = await response.json();
        console.log('✅ Desparasitación registrada exitosamente:', newDeworming);
        await loadPetsFromBackend();
    return newDeworming;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al registrar desparasitación');
      }
    } catch (error) {
      console.error('❌ Error al registrar desparasitación:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Registros de Salud (Consultas)
  const addHealthRecord = async (petId, healthData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        record_type: healthData.recordType,
        date: healthData.date,
        veterinarian: healthData.veterinarian,
        description: healthData.description,
        diagnosis: healthData.diagnosis || '',
        treatment: healthData.treatment || '',
        medications: healthData.medications || '',
        cost: healthData.cost ? parseFloat(healthData.cost) : null,
        notes: healthData.notes || '',
        next_due_date: healthData.hasFollowUp ? healthData.nextDueDate : null
      };

      const response = await fetch(`${API_BASE_URL}/health-records/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newRecord = await response.json();
        console.log('✅ Registro de salud agregado exitosamente:', newRecord);
        await loadPetsFromBackend();
        return newRecord;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al agregar registro de salud');
      }
    } catch (error) {
      console.error('❌ Error al agregar registro de salud:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Funciones para Contactos de Emergencia
  const addEmergencyContact = async (petId, contactData) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      };

      const backendData = {
        pet: petId,
        name: contactData.name,
        phone: contactData.phone,
        relationship: contactData.relationship,
        is_primary: contactData.isPrimary
      };

      const response = await fetch(`${API_BASE_URL}/emergency-contacts/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendData)
      });

      if (response.ok) {
        const newContact = await response.json();
        console.log('✅ Contacto de emergencia agregado exitosamente:', newContact);
        await loadPetsFromBackend();
        return newContact;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al agregar contacto de emergencia');
      }
    } catch (error) {
      console.error('❌ Error al agregar contacto de emergencia:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addTreatment = (petId, treatmentData) => {
    const newTreatment = {
      ...treatmentData,
      id: Date.now(),
      created_date: new Date().toISOString()
    };

    setPets(prev => prev.map(pet => {
      if (pet.id === petId) {
        return {
          ...pet,
          alternative_treatments: [...pet.alternative_treatments, newTreatment],
          updated_date: new Date().toISOString()
        };
      }
      return pet;
    }));

    return newTreatment;
  };

  const updateFeedingInfo = (petId, feedingData) => {
    setPets(prev => prev.map(pet => {
      if (pet.id === petId) {
        return {
          ...pet,
          feeding_info: { ...pet.feeding_info, ...feedingData },
          updated_date: new Date().toISOString()
        };
      }
      return pet;
    }));
  };

  const addAlert = (petId, alertData) => {
    const newAlert = {
      ...alertData,
      id: Date.now(),
      created_date: new Date().toISOString()
    };

    setPets(prev => prev.map(pet => {
      if (pet.id === petId) {
        return {
          ...pet,
          alerts: [...pet.alerts, newAlert],
          updated_date: new Date().toISOString()
        };
      }
      return pet;
    }));

    return newAlert;
  };

  const updateAlert = (petId, alertId, updates) => {
    setPets(prev => prev.map(pet => {
      if (pet.id === petId) {
        return {
          ...pet,
          alerts: pet.alerts.map(alert => 
            alert.id === alertId ? { ...alert, ...updates } : alert
          ),
          updated_date: new Date().toISOString()
        };
      }
      return pet;
    }));
  };

  // Funciones de búsqueda y filtrado
  const searchPets = (query) => {
    const lowerQuery = query.toLowerCase();
    return pets.filter(pet => 
      pet.name.toLowerCase().includes(lowerQuery) ||
      pet.breed.toLowerCase().includes(lowerQuery) ||
      pet.owner.toLowerCase().includes(lowerQuery) ||
      pet.chip_number.toLowerCase().includes(lowerQuery)
    );
  };

  const getPetById = (id) => {
    return pets.find(pet => pet.id === id);
  };

  const getPetsByOwner = (ownerName) => {
    return pets.filter(pet => pet.owner === ownerName);
  };

  // Funciones de utilidad
  const generateReminders = (pet) => {
    const reminders = [];
    const today = new Date();

    // Recordatorios de vacunas
    pet.vaccine_records.forEach(vaccine => {
      if (vaccine.next_due_date) {
        const dueDate = new Date(vaccine.next_due_date);
        const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntil <= 30) {
          reminders.push({
            id: `vaccine-${vaccine.id}`,
            type: 'vaccine',
            title: `Vacuna ${vaccine.vaccine_name}`,
            due_date: vaccine.next_due_date,
            priority: daysUntil <= 0 ? 'urgent' : daysUntil <= 7 ? 'warning' : 'info',
            days_until: daysUntil
          });
        }
      }
    });

    // Recordatorios de desparasitación
    pet.deworming_records.forEach(deworming => {
      if (deworming.next_due_date) {
        const dueDate = new Date(deworming.next_due_date);
        const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntil <= 30) {
          reminders.push({
            id: `deworming-${deworming.id}`,
            type: 'deworming',
            title: `Desparasitación ${deworming.product_name}`,
            due_date: deworming.next_due_date,
            priority: daysUntil <= 0 ? 'urgent' : daysUntil <= 7 ? 'warning' : 'info',
            days_until: daysUntil
          });
        }
      }
    });

    return reminders.sort((a, b) => a.days_until - b.days_until);
  };

  const updatePetReminders = (petId) => {
    const pet = getPetById(petId);
    if (pet) {
      const reminders = generateReminders(pet);
      updatePet(petId, { upcoming_reminders: reminders });
    }
  };

  // Función para simular envío al backend
  const saveToBackend = async (endpoint, data) => {
    setLoading(true);
    setError(null);

    try {
      // Simular llamada al backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simular respuesta exitosa
      const response = { success: true, data, message: 'Guardado exitosamente' };
      
      setLoading(false);
      return response;
    } catch (err) {
      setError('Error al guardar en el backend');
      setLoading(false);
      throw err;
    }
  };

  const value = {
    // Estado
    pets,
    loading,
    error,
    
    // Funciones CRUD
    addPet,
    updatePet,
    deletePet,
    
    // Funciones nuevas con backend
    addVeterinarian,
    addAllergy,
    addFeedingInfo,
    addEmergencyContact,
    
    // Funciones de registros médicos
    addVaccineRecord,
    addDewormingRecord,
    addHealthRecord,
    addTreatment,
    updateFeedingInfo,
    addAlert,
    updateAlert,
    
    // Funciones de búsqueda
    searchPets,
    getPetById,
    getPetsByOwner,
    
    // Funciones de utilidad
    generateReminders,
    updatePetReminders,
    saveToBackend,
    loadPetsFromBackend  // Exportar para poder recargar desde fuera
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export { DataProvider, useData };
