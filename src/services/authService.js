/**
 * Service API pour les appels au backend
 * Gère la communication avec le serveur pour l'authentification
 */

// Configuration de l'URL de base de l'API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Appelle l'API de connexion
 * @param {string} identifier - Email de l'utilisateur
 * @param {string} password - Mot de passe de l'utilisateur
 * @returns {Promise<Object>} Réponse de l'API contenant token et infos utilisateur
 */
export const loginUser = async (identifier, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifier,
        password,
      }),
    });

    // Vérifie si la réponse est OK
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur de connexion');
    }

    // Retourne les données de la réponse
    return await response.json();
  } catch (error) {
    // Lance une erreur avec un message approprié
    throw new Error(error.message || 'Erreur lors de la connexion au serveur');
  }
};

/**
 * Récupère le token du localStorage
 * @returns {string|null} Token JWT or null
 */
export const getToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Récupère les infos utilisateur du localStorage
 * @returns {Object|null} Infos utilisateur ou null
 */
export const getUserInfo = () => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? JSON.parse(userInfo) : null;
};

/**
 * Déconnecte l'utilisateur en supprimant les données du localStorage
 */
export const logout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userInfo');
};
