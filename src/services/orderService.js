/**
 * Service API pour les commandes
 * Gère les opérations liées aux commandes (consultation, acceptation, refus)
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Récupère le token JWT du localStorage
 * @returns {string|null} Token JWT or null
 */
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Récupère toutes les commandes avec filtrage et pagination
 * @param {Object} options - Options de requête
 * @param {string} options.status - Filtre par statut (pending, accepted, rejected)
 * @param {number} options.page - Numéro de page (défaut: 1)
 * @param {number} options.limit - Nombre de commandes par page (défaut: 10)
 * @returns {Promise<Object>} Données des commandes paginées
 */
export const getOrders = async (options = {}) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    // Construire l'URL avec les paramètres
    const params = new URLSearchParams();
    if (options.status) params.append('status', options.status);
    if (options.page) params.append('page', options.page);
    if (options.limit) params.append('limit', options.limit);

    const queryString = params.toString();
    const url = `${API_BASE_URL}/api/orders${queryString ? '?' + queryString : ''}`;
    
    console.log('🌐 Récupération des commandes:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Réponse API - Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Erreur API:', errorData);
      throw new Error(errorData.message || 'Erreur lors de la récupération des commandes');
    }

    const data = await response.json();
    console.log('✅ Commandes reçues:', data);
    
    return data;
  } catch (error) {
    console.error('💥 Exception:', error);
    throw new Error(error.message || 'Erreur lors de la récupération des commandes');
  }
};

/**
 * Accepte une commande
 * @param {string} orderId - ID de la commande
 * @returns {Promise<Object>} Réponse du serveur
 */
export const acceptOrder = async (orderId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    if (!orderId) {
      throw new Error('ID de commande requis');
    }

    const url = `${API_BASE_URL}/api/orders/${orderId}/accept`;
    console.log('🌐 Acceptation de la commande:', url);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Réponse API - Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Erreur API:', errorData);
      throw new Error(errorData.message || 'Erreur lors de l\'acceptation de la commande');
    }

    const data = await response.json();
    console.log('✅ Commande acceptée:', data);
    
    return data;
  } catch (error) {
    console.error('💥 Exception:', error);
    throw new Error(error.message || 'Erreur lors de l\'acceptation de la commande');
  }
};

/**
 * Refuse une commande
 * @param {string} orderId - ID de la commande
 * @returns {Promise<Object>} Réponse du serveur
 */
export const rejectOrder = async (orderId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    if (!orderId) {
      throw new Error('ID de commande requis');
    }

    const url = `${API_BASE_URL}/api/orders/${orderId}/reject`;
    console.log('🌐 Refus de la commande:', url);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Réponse API - Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Erreur API:', errorData);
      throw new Error(errorData.message || 'Erreur lors du refus de la commande');
    }

    const data = await response.json();
    console.log('✅ Commande refusée:', data);
    
    return data;
  } catch (error) {
    console.error('💥 Exception:', error);
    throw new Error(error.message || 'Erreur lors du refus de la commande');
  }
};

/**
 * Normalise une commande - s'assure qu'elle a une propriété 'id'
 * Gère les formats: {id: ...} et {_id: ...} (MongoDB)
 * @param {Object} order - Commande brute de l'API
 * @returns {Object} Commande normalisée avec propriété 'id'
 */
export const normalizeOrder = (order) => {
  if (!order) return order;
  
  if (order.id) {
    return order;
  }
  
  if (order._id) {
    return {
      ...order,
      id: order._id.toString(),
    };
  }
  
  return order;
};

/**
 * Normalise un tableau de commandes
 * @param {Array} orders - Tableau de commandes brutes
 * @returns {Array} Tableau de commandes normalisées
 */
export const normalizeOrders = (orders) => {
  if (!Array.isArray(orders)) return [];
  return orders.map(normalizeOrder);
};
