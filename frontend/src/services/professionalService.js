import { queryClient } from '../App';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Servicio para gestionar profesionales (psicólogos y abogados)
 */
export const professionalService = {
  /**
   * Obtener todos los profesionales
   */
  getProfessionals: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data || data; // Algunos endpoints retornan { data: [...] }
    } catch (error) {
      console.error('Error fetching professionals:', error);
      throw error;
    }
  },

  /**
   * Obtener un profesional por ID
   */
  getProfessionalById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data || data;
    } catch (error) {
      console.error('Error fetching professional:', error);
      throw error;
    }
  },

  /**
   * Crear un nuevo profesional
   */
  createProfessional: async (professionalData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(professionalData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error ${response.status}`);
      }

      const data = await response.json();
      
      // Invalidar queries después de crear
      await queryClient.invalidateQueries({ queryKey: ['professionals'] });
      
      return data.data || data;
    } catch (error) {
      console.error('Error creating professional:', error);
      throw error;
    }
  },

  /**
   * Actualizar un profesional
   */
  updateProfessional: async (id, professionalData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(professionalData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error ${response.status}`);
      }

      const data = await response.json();
      
      // Invalidar queries después de actualizar
      await queryClient.invalidateQueries({ queryKey: ['professionals'] });
      await queryClient.invalidateQueries({ queryKey: ['professional', id] });
      
      return data.data || data;
    } catch (error) {
      console.error('Error updating professional:', error);
      throw error;
    }
  },

  /**
   * Aprobar un profesional (cambiar estado a APPROVED)
   */
  approveProfessional: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}/approve`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error ${response.status}`);
      }

      const data = await response.json();
      
      // Invalidar queries
      await queryClient.invalidateQueries({ queryKey: ['professionals'] });
      
      return data.data || data;
    } catch (error) {
      console.error('Error approving professional:', error);
      throw error;
    }
  },

  /**
   * Rechazar un profesional (cambiar estado a REJECTED)
   */
  rejectProfessional: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}/reject`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error ${response.status}`);
      }

      const data = await response.json();
      
      // Invalidar queries
      await queryClient.invalidateQueries({ queryKey: ['professionals'] });
      
      return data.data || data;
    } catch (error) {
      console.error('Error rejecting professional:', error);
      throw error;
    }
  },

  /**
   * Eliminar un profesional
   */
  deleteProfessional: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error ${response.status}`);
      }

      // Invalidar queries después de eliminar
      await queryClient.invalidateQueries({ queryKey: ['professionals'] });
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting professional:', error);
      throw error;
    }
  },

  /**
   * Buscar profesionales por filtros
   */
  searchProfessionals: async (filters) => {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters.type) queryParams.append('type', filters.type);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.specialty) queryParams.append('specialty', filters.specialty);

      const response = await fetch(
        `${API_BASE_URL}/professionals/search?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data || data;
    } catch (error) {
      console.error('Error searching professionals:', error);
      throw error;
    }
  },

  /**
   * Obtener estadísticas de profesionales
   */
  getProfessionalStats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/stats`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data || data;
    } catch (error) {
      console.error('Error fetching professional stats:', error);
      throw error;
    }
  }
};