/**
 * 📚 GUIDE COMPLET - Exemples et améliorations pour le Login
 * 
 * Ce fichier contient des exemples de code et des suggestions
 * pour améliorer et étendre le composant Login.
 */

// ============================================================================
// 1️⃣ EXEMPLE : Utiliser le Login dans l'application
// ============================================================================

/*
// App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  )
}
*/


// ============================================================================
// 2️⃣ AMÉLIORATION : Validation email avancée
// ============================================================================

/*
// À ajouter dans Login.jsx

const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validateForm = () => {
  if (!identifier.trim()) {
    setError('Veuillez entrer votre email');
    return false;
  }
  
  // Validation email avec regex
  if (!validateEmail(identifier)) {
    setError('Email invalide');
    return false;
  }
  
  if (!password.trim()) {
    setError('Veuillez entrer votre mot de passe');
    return false;
  }
  
  // Validation mot de passe minimum 6 caractères
  if (password.length < 6) {
    setError('Le mot de passe doit avoir au moins 6 caractères');
    return false;
  }
  
  return true;
};
*/


// ============================================================================
// 3️⃣ AMÉLIORATION : Récupérer l'erreur du serveur
// ============================================================================

/*
// Mise à jour dans loginUser de authService.js

export const loginUser = async (identifier, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Utilise le message d'erreur du serveur
      throw new Error(data.error || data.message || 'Erreur de connexion');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};
*/


// ============================================================================
// 4️⃣ AMÉLIORATION : Ajouter "Mémoriser identifiant"
// ============================================================================

/*
// À ajouter dans Login.jsx

const [rememberMe, setRememberMe] = useState(false);

useEffect(() => {
  // Charger l'email sauvegardé
  const savedEmail = localStorage.getItem('rememberedEmail');
  if (savedEmail) {
    setIdentifier(savedEmail);
    setRememberMe(true);
  }
}, []);

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) return;
  
  // Sauvegarder email si "Mémoriser" est coché
  if (rememberMe) {
    localStorage.setItem('rememberedEmail', identifier);
  } else {
    localStorage.removeItem('rememberedEmail');
  }
  
  // ... reste du code
};

// À ajouter dans le formulaire HTML
<div className="flex items-center">
  <input
    type="checkbox"
    id="rememberMe"
    checked={rememberMe}
    onChange={(e) => setRememberMe(e.target.checked)}
    className="h-4 w-4 text-green-600"
  />
  <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-700">
    Mémoriser mon identifiant
  </label>
</div>
*/


// ============================================================================
// 5️⃣ AMÉLIORATION : Ajouter "Afficher/Masquer mot de passe"
// ============================================================================

/*
// À ajouter dans Login.jsx

const [showPassword, setShowPassword] = useState(false);

// Dans le formulaire
<div className="relative">
  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
    Mot de passe
  </label>
  <div className="relative">
    <input
      id="password"
      type={showPassword ? "text" : "password"}
      value={password}
      onChange={handlePasswordChange}
      disabled={isLoading}
      className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg"
    />
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-3 top-3 text-gray-500"
    >
      {showPassword ? "👁️" : "👁️‍🗨️"}
    </button>
  </div>
</div>
*/


// ============================================================================
// 6️⃣ AMÉLIORATION : Ajouter les liens
// ============================================================================

/*
// Liens à ajouter dans le formulaire

<div className="flex justify-between text-sm mb-6">
  <a href="/forgot-password" className="text-green-600 hover:text-green-700">
    Mot de passe oublié ?
  </a>
  <a href="/register" className="text-green-600 hover:text-green-700">
    Créer un compte
  </a>
</div>
*/


// ============================================================================
// 7️⃣ AMÉLIORATION : Protéger les routes avec PrivateRoute
// ============================================================================

/*
// Créer un nouveau fichier: src/components/PrivateRoute.jsx

import { Navigate } from 'react-router-dom'
import { getToken } from '../services/authService'

function PrivateRoute({ element }) {
  const token = getToken();
  
  // Si pas de token, redirige vers login
  if (!token) {
    return <Navigate to="/login" replace />
  }
  
  // Si token existe, affiche la route
  return element;
}

export default PrivateRoute;

// Utilisation dans App.jsx
<Route 
  path="/dashboard" 
  element={<PrivateRoute element={<Dashboard />} />} 
/>
*/


// ============================================================================
// 8️⃣ AMÉLIORATION : Gérer le délai d'expiration du token
// ============================================================================

/*
// Dans Login.jsx

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) return;
  
  setIsLoading(true);
  setError('');
  
  try {
    const response = await loginUser(identifier, password);
    
    if (response.token && response.user) {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('userInfo', JSON.stringify(response.user));
      
      // Stocker l'heure de connexion
      localStorage.setItem('loginTime', Date.now());
      
      // Token expire dans 24h (86400000 ms)
      const expirationTime = Date.now() + (24 * 60 * 60 * 1000);
      localStorage.setItem('tokenExpiry', expirationTime);
      
      navigate('/dashboard');
    }
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};

// Vérifier l'expiration du token
const isTokenExpired = () => {
  const expiry = localStorage.getItem('tokenExpiry');
  if (!expiry) return true;
  return Date.now() > parseInt(expiry);
};
*/


// ============================================================================
// 9️⃣ AMÉLIORATION : Afficher les tentatives échouées
// ============================================================================

/*
// À ajouter dans authService.js

export const getLoginAttempts = () => {
  return parseInt(localStorage.getItem('loginAttempts') || '0');
};

export const incrementLoginAttempts = () => {
  const attempts = getLoginAttempts() + 1;
  localStorage.setItem('loginAttempts', attempts);
  
  // Bloquer après 5 tentatives pendant 15 minutes
  if (attempts >= 5) {
    const lockTime = Date.now() + (15 * 60 * 1000);
    localStorage.setItem('accountLockTime', lockTime);
  }
};

export const resetLoginAttempts = () => {
  localStorage.removeItem('loginAttempts');
  localStorage.removeItem('accountLockTime');
};

export const isAccountLocked = () => {
  const lockTime = localStorage.getItem('accountLockTime');
  if (!lockTime) return false;
  
  if (Date.now() > parseInt(lockTime)) {
    resetLoginAttempts();
    return false;
  }
  
  return true;
};

// Dans Login.jsx
const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (isAccountLocked()) {
    setError('Trop de tentatives. Compte bloqué pendant 15 minutes.');
    return;
  }
  
  try {
    // ... code de connexion
    resetLoginAttempts();
  } catch (err) {
    incrementLoginAttempts();
    const attempts = getLoginAttempts();
    setError(`${err.message}. Tentatives restantes: ${5 - attempts}`);
  }
};
*/


// ============================================================================
// 🔟 EXEMPLE : Utiliser axios au lieu de fetch
// ============================================================================

/*
// npm install axios

// Dans authService.js
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const api = axios.create({
  baseURL: API_BASE_URL,
})

export const loginUser = async (identifier, password) => {
  try {
    const response = await api.post('/api/users/login', {
      identifier,
      password,
    })
    return response.data
  } catch (error) {
    const message = error.response?.data?.message || error.message
    throw new Error(message)
  }
}

// Add token à toutes les requêtes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
*/


// ============================================================================
// 1️⃣1️⃣ EXEMPLE : Tester le Login localement sans backend
// ============================================================================

/*
// Mock pour tester sans backend
export const loginUser = async (identifier, password) => {
  // Simule un délai réseau
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Accepte n'importe quel email/mot de passe pour les tests
  if (identifier && password) {
    return {
      message: 'Login successful',
      token: 'jwt_token_mock_' + Date.now(),
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: 'Admin User',
        identifier: identifier,
        points: 150,
      },
    }
  }
  
  throw new Error('Email ou mot de passe invalide')
}
*/


// ============================================================================
// SUMMARY 📋
// ============================================================================

/*
✅ Ce que le Login fait déjà:
  - Form validation
  - Loading state avec spinner
  - Error messages
  - JWT token storage
  - User info storage
  - Redirect après connexion
  - Responsive design
  - Tailwind styling

🚀 Améliorations possibles:
  - Validation email avancée
  - "Remember me" checkbox
  - Show/hide password toggle
  - Liens (mot de passe oublié, inscription)
  - Gestion des tentatives échouées
  - Token expiration handling
  - Axios au lieu de fetch
  - 2FA / Authentication à deux facteurs
  - Social login (Google, GitHub)
  - Session timeout warning

📚 Ressources:
  - Tailwind CSS: https://tailwindcss.com
  - React Router: https://reactrouter.com
  - React Hooks: https://react.dev/reference/react
  - JWT: https://jwt.io
*/
