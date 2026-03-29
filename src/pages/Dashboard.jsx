import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getUserInfo } from '../services/authService';

/**
 * Composant Dashboard - Page d'accueil après connexion
 */
function Dashboard() {
  const navigate = useNavigate();
  const userInfo = getUserInfo();

  useEffect(() => {
    // Vérifie si l'utilisateur est connecté
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  /**
   * Gère la déconnexion
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center mb-3 flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-green-600">GreenScore Dashboard</h1>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
            >
              Déconnexion
            </button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => navigate('/products')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
            >
              📊 Voir les produits
            </button>
            <button
              onClick={() => navigate('/add-product')}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
            >
              ➕ Ajouter un produit
            </button>
            <button
              onClick={() => navigate('/orders')}
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
            >
              📦 Gestion des commandes
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Bienvenue!</h2>

          {userInfo && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                <p className="text-gray-600 mb-2">Nom</p>
                <p className="text-xl font-semibold text-gray-800">{userInfo.name}</p>
              </div>
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <p className="text-gray-600 mb-2">Email</p>
                <p className="text-xl font-semibold text-gray-800">{userInfo.identifier}</p>
              </div>
              <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                <p className="text-gray-600 mb-2">Points</p>
                <p className="text-xl font-semibold text-gray-800">{userInfo.points}</p>
              </div>
              <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                <p className="text-gray-600 mb-2">ID Utilisateur</p>
                <p className="text-lg font-semibold text-gray-800 break-all">{userInfo.id}</p>
              </div>
            </div>
          )}
        </div>

        {/* Raccourcis rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gestion des produits */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">📦 Gestion des produits</h3>
            <p className="text-gray-600 mb-4">Gérez l'inventaire de vos produits</p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => navigate('/products')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition text-sm"
              >
                Voir la liste
              </button>
              <button
                onClick={() => navigate('/add-product')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition text-sm"
              >
                Ajouter nouveau
              </button>
            </div>
          </div>

          {/* Gestion des commandes */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">📬 Gestion des commandes</h3>
            <p className="text-gray-600 mb-4">Consultez et gérez les commandes clients</p>
            <button
              onClick={() => navigate('/orders')}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 rounded-lg font-medium transition"
            >
              Voir les commandes
            </button>
          </div>

          {/* Statistiques */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">📊 Statistiques</h3>
            <p className="text-gray-600 mb-4">Consultez les statistiques de vente</p>
            <button
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled
            >
              Prochainement...
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
