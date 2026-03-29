import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService';

/**
 * Composant de connexion Admin pour GreenScore
 * Permet aux administrateurs de se connecter à l'application
 */
function Login() {
  // État pour l'email/identifiant
  const [identifier, setIdentifier] = useState('');
  
  // État pour le mot de passe
  const [password, setPassword] = useState('');
  
  // État pour les messages d'erreur
  const [error, setError] = useState('');
  
  // État pour gérer le chargement pendant l'appel API
  const [isLoading, setIsLoading] = useState(false);
  
  // Hook pour rediriger après connexion réussie
  const navigate = useNavigate();

  /**
   * Gère le changement du champ email
   */
  const handleIdentifierChange = (e) => {
    setIdentifier(e.target.value);
    // Efface le message d'erreur quand l'utilisateur modifie les champs
    if (error) setError('');
  };

  /**
   * Gère le changement du champ mot de passe
   */
  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    // Efface le message d'erreur quand l'utilisateur modifie les champs
    if (error) setError('');
  };

  /**
   * Valide que les champs ne sont pas vides
   * @returns {boolean} true si les champs sont valides
   */
  const validateForm = () => {
    if (!identifier.trim()) {
      setError('Veuillez entrer votre email');
      return false;
    }
    if (!password.trim()) {
      setError('Veuillez entrer votre mot de passe');
      return false;
    }
    return true;
  };

  /**
   * Gère la soumission du formulaire de connexion
   */
  const handleSubmit = async (e) => {
    // Empêche le rechargement de la page
    e.preventDefault();

    // Valide le formulaire avant d'envoyer
    if (!validateForm()) {
      return;
    }

    // Active le state de chargement
    setIsLoading(true);
    setError('');

    try {
      // Appelle l'API de connexion
      const response = await loginUser(identifier, password);

      // Vérifie que la réponse contient les données nécessaires
      if (response.token && response.user) {
        // Sauvegarde le token JWT dans localStorage
        localStorage.setItem('authToken', response.token);

        // Sauvegarde les infos utilisateur dans localStorage
        localStorage.setItem('userInfo', JSON.stringify(response.user));

        // Redirige vers le dashboard après connexion réussie
        navigate('/dashboard');
      } else {
        setError('Réponse invalide du serveur');
      }
    } catch (err) {
      // Affiche le message d'erreur
      setError(err.message || 'Erreur lors de la connexion');
      console.error('Erreur de connexion:', err);
    } finally {
      // Désactive le state de chargement
      setIsLoading(false);
    }
  };

  // Vérifie si les champs sont remplis (pour désactiver le bouton)
  const isFormValid = identifier.trim() !== '' && password.trim() !== '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Carte de connexion */}
        <div className="bg-white rounded-lg shadow-2xl p-8 border border-gray-200">
          {/* Logo/Titre */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">GreenScore</h1>
            <p className="text-gray-600">Espace Admin</p>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">
                ⚠️ {error}
              </p>
            </div>
          )}

          {/* Formulaire de connexion */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Champ Identifiant */}
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-gray-700 mb-2">
                Identifiant
              </label>
              <input
                id="identifier"
                type="text"
                placeholder="Entrez votre identifiant"
                value={identifier}
                onChange={handleIdentifierChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            {/* Champ Mot de passe */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={handlePasswordChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            {/* Bouton de connexion */}
            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  {/* Spinner de chargement */}
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Connexion en cours...
                </span>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          {/* Info supplémentaire */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Vous avez besoin d'aide ? <a href="#" className="text-green-600 hover:text-green-700 font-medium">Contactez le support</a>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            © 2024 GreenScore. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
