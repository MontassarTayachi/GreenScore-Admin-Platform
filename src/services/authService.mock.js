/**
 * 🧪 FICHIER DE MOCK - Pour tester sans backend
 * 
 * Importe ce fichier au lieu de authService.js en développement
 * pour tester le Login sans avoir besoin du backend
 */

/**
 * Mock de la fonction loginUser
 * Simule un appel API réussi après 1 seconde
 * @param {string} identifier - Email
 * @param {string} password - Mot de passe
 * @returns {Promise<Object>} Réponse simulée
 */
export const loginUser = async (identifier, password) => {
  // Simule un délai réseau de 1 seconde
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Accepte n'importe quel email/mot de passe pour les tests
  if (identifier && password) {
    return {
      message: 'Login successful',
      token: 'jwt_token_mock_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: 'Admin Test User',
        identifier: identifier,
        points: Math.floor(Math.random() * 1000),
      },
    };
  }

  // Simule une erreur
  throw new Error('Email ou mot de passe invalide');
};

/**
 * Récupère le token du localStorage
 */
export const getToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Récupère les infos utilisateur du localStorage
 */
export const getUserInfo = () => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? JSON.parse(userInfo) : null;
};

/**
 * Déconnecte l'utilisateur
 */
export const logout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userInfo');
};

// ============================================================================
// AUTRES MOCKS POSSIBLES
// ============================================================================

/*
// Mock avec test des identifiants
export const loginUser = async (identifier, password) => {
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Identifiants de test
  const testUsers = {
    'admin@example.com': 'password123',
    'test@example.com': 'test123',
    'user@example.com': 'user123',
  };

  if (testUsers[identifier] === password) {
    return {
      message: 'Login successful',
      token: 'jwt_token_' + Date.now(),
      user: {
        id: 'user_123',
        name: 'Admin User',
        identifier: identifier,
        points: 150,
      },
    };
  }

  throw new Error('Email ou mot de passe invalide');
};


// Mock avec simulation d'erreurs
export const loginUser = async (identifier, password) => {
  const randomError = Math.random();

  // 10% de chance d'erreur 500
  if (randomError < 0.1) {
    throw new Error('Erreur serveur');
  }

  // 20% de chance d'identifiants invalides
  if (randomError < 0.3) {
    throw new Error('Email ou mot de passe invalide');
  }

  // 70% de success
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    message: 'Login successful',
    token: 'jwt_token_' + Date.now(),
    user: {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name: 'Mock User',
      identifier: identifier,
      points: Math.floor(Math.random() * 500),
    },
  };
};
*/
