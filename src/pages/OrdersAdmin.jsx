import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders, acceptOrder, rejectOrder, normalizeOrders } from '../services/orderService';

/**
 * Composant OrdersAdmin - Interface de gestion des commandes pour les administrateurs
 * Permet de voir, filtrer, accepter et refuser les commandes
 */
function OrdersAdmin() {
  // États pour les commandes
  const [orders, setOrders] = useState([]);
  
  // États pour les filtres
  const [filters, setFilters] = useState({
    status: '', // 'pending', 'accepted', 'rejected' ou ''
  });

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [limiteParPage, setLimiteParPage] = useState(10);

  // États pour l'UI
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // États pour les actions
  const [actioningOrder, setActioningOrder] = useState(null); // ID de la commande en cours de traitement
  const [confirmAction, setConfirmAction] = useState(null); // {orderId, action: 'accept'|'reject'}

  const navigate = useNavigate();

  // Statuts disponibles
  const statuses = [
    { value: '', label: 'Tous les statuts' },
    { value: 'pending', label: '⏳ En attente' },
    { value: 'accepted', label: '✅ Acceptées' },
    { value: 'rejected', label: '❌ Refusées' },
  ];

  /**
   * Charge les commandes au montage ou quand les filtres/page changent
   */
  useEffect(() => {
    loadOrders();
  }, [currentPage, filters.status]);

  /**
   * Charge les commandes depuis l'API
   */
  const loadOrders = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      console.log('📦 Chargement des commandes...', { page: currentPage, status: filters.status });
      
      const data = await getOrders({
        status: filters.status || undefined,
        page: currentPage,
        limit: limiteParPage,
      });

      console.log('✅ Réponse API:', data);

      // Normaliser les commandes
      const normalized = data.orders ? normalizeOrders(data.orders) : [];
      
      setOrders(normalized);
      setTotalOrders(data.total || 0);
      setTotalPages(data.pages || 1);
      setCurrentPage(data.page || 1);

      console.log(`📊 ${normalized.length} commande(s) chargée(s)`);
    } catch (err) {
      console.error('❌ Erreur lors du chargement:', err);
      setError(err.message || 'Erreur lors du chargement des commandes');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Gère les changements de filtre
   */
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1); // Réinitialiser la page
  };

  /**
   * Réinitialise les filtres
   */
  const resetFilters = () => {
    setFilters({ status: '' });
    setCurrentPage(1);
  };

  /**
   * Initie l'acceptation d'une commande (avec confirmation)
   */
  const handleAcceptClick = (order) => {
    setConfirmAction({ orderId: order.id, action: 'accept', orderInfo: order });
  };

  /**
   * Initie le refus d'une commande (avec confirmation)
   */
  const handleRejectClick = (order) => {
    setConfirmAction({ orderId: order.id, action: 'reject', orderInfo: order });
  };

  /**
   * Confirme l'acceptation d'une commande
   */
  const handleConfirmAccept = async () => {
    if (!confirmAction || confirmAction.action !== 'accept') return;

    setActioningOrder(confirmAction.orderId);
    setError('');

    try {
      console.log('✅ Acceptation de la commande:', confirmAction.orderId);
      await acceptOrder(confirmAction.orderId);
      
      setSuccessMessage(`✅ Commande #${confirmAction.orderId.slice(0, 8)} acceptée`);
      setTimeout(() => setSuccessMessage(''), 3000);
      
      setConfirmAction(null);
      loadOrders();
    } catch (err) {
      console.error('❌ Erreur:', err);
      setError(err.message || 'Erreur lors de l\'acceptation');
    } finally {
      setActioningOrder(null);
    }
  };

  /**
   * Confirme le refus d'une commande
   */
  const handleConfirmReject = async () => {
    if (!confirmAction || confirmAction.action !== 'reject') return;

    setActioningOrder(confirmAction.orderId);
    setError('');

    try {
      console.log('❌ Refus de la commande:', confirmAction.orderId);
      await rejectOrder(confirmAction.orderId);
      
      setSuccessMessage(`❌ Commande #${confirmAction.orderId.slice(0, 8)} refusée`);
      setTimeout(() => setSuccessMessage(''), 3000);
      
      setConfirmAction(null);
      loadOrders();
    } catch (err) {
      console.error('❌ Erreur:', err);
      setError(err.message || 'Erreur lors du refus');
    } finally {
      setActioningOrder(null);
    }
  };

  /**
   * Annule l'action en cours
   */
  const handleCancelAction = () => {
    setConfirmAction(null);
  };

  /**
   * Affiche le badge de statut approprié
   */
  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">✅ Acceptée</span>;
      case 'rejected':
        return <span className="inline-block px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">❌ Refusée</span>;
      case 'pending':
      default:
        return <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">⏳ En attente</span>;
    }
  };

  /**
   * Formate une date
   */
  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Date invalide';
    }
  };

  /**
   * Formate un prix
   */
  const formatPrice = (price) => {
    return `€${(price || 0).toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        
        {/* En-tête */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-green-600 hover:text-green-700 font-medium mb-4"
          >
            ← Retour au Dashboard
          </button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📦 Gestion des Commandes</h1>
          <p className="text-gray-600">Total: <strong>{totalOrders}</strong> commande(s)</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm font-medium">⚠️ {error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm font-medium">{successMessage}</p>
          </div>
        )}

        {/* Filtres */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">🔍 Filtrer les commandes</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Statut */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statut
              </label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {statuses.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            {/* Limite par page */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Commandes par page
              </label>
              <select
                value={limiteParPage}
                onChange={(e) => {
                  setLimiteParPage(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>

            {/* Bouton Réinitialiser */}
            <div className="flex items-end">
              <button
                onClick={resetFilters}
                className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-medium transition"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>

        {/* Chargement */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <svg className="animate-spin h-12 w-12 text-green-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-600">Chargement des commandes...</p>
            </div>
          </div>
        )}

        {/* Tableau des commandes */}
        {!isLoading && (
          <>
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-600 text-lg">📭 Aucune commande trouvée avec ces critères</p>
                {filters.status && (
                  <button
                    onClick={resetFilters}
                    className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Tableau responsive */}
                <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">ID Commande</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Utilisateur</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Produits</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-gray-800">Total</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Points</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Statut</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Date</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order, index) => (
                        <tr 
                          key={order.id} 
                          className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50 hover:bg-gray-100'}
                        >
                          {/* ID Commande */}
                          <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                            #{order.id ? order.id.slice(0, 8) : 'N/A'}
                          </td>

                          {/* Utilisateur */}
                          <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                            {order.user?.name || order.userId || 'Utilisateur supprimé'}
                          </td>

                          {/* Produits */}
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {order.items && order.items.length > 0 ? (
                              <div className="max-w-xs">
                                {order.items.map((item, idx) => (
                                  <div key={idx} className="text-xs">
                                    {item.productName} (×{item.quantity})
                                  </div>
                                ))}
                              </div>
                            ) : (
                              'Aucun article'
                            )}
                          </td>

                          {/* Total */}
                          <td className="px-6 py-4 text-sm text-right font-semibold text-green-600">
                            {formatPrice(order.totalPrice)}
                          </td>

                          {/* Points */}
                          <td className="px-6 py-4 text-sm text-center font-semibold text-blue-600">
                            {order.totalPoints || 0} pts
                          </td>

                          {/* Statut */}
                          <td className="px-6 py-4 text-sm text-center">
                            {getStatusBadge(order.status)}
                          </td>

                          {/* Date */}
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {formatDate(order.createdAt)}
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-sm text-center">
                            <div className="flex justify-center gap-2 flex-wrap">
                              {order.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleAcceptClick(order)}
                                    disabled={actioningOrder === order.id}
                                    className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg font-medium text-xs transition"
                                  >
                                    {actioningOrder === order.id ? '⏳' : '✅'} Accepter
                                  </button>
                                  <button
                                    onClick={() => handleRejectClick(order)}
                                    disabled={actioningOrder === order.id}
                                    className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg font-medium text-xs transition"
                                  >
                                    {actioningOrder === order.id ? '⏳' : '❌'} Refuser
                                  </button>
                                </>
                              )}
                              {order.status === 'accepted' && (
                                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-lg font-medium text-xs">
                                  ✅ Acceptée
                                </span>
                              )}
                              {order.status === 'rejected' && (
                                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-lg font-medium text-xs">
                                  ❌ Refusée
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center items-center gap-4">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-800 rounded-lg font-medium transition disabled:cursor-not-allowed"
                    >
                      ← Précédent
                    </button>

                    <div className="text-gray-700 font-medium">
                      Page <strong>{currentPage}</strong> / <strong>{totalPages}</strong>
                      <span className="text-sm text-gray-500 ml-2">
                        ({orders.length} commande{orders.length > 1 ? 's' : ''} affichée{orders.length > 1 ? 's' : ''})
                      </span>
                    </div>

                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-800 rounded-lg font-medium transition disabled:cursor-not-allowed"
                    >
                      Suivant →
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Modal de confirmation */}
        {confirmAction && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {confirmAction.action === 'accept' ? '✅ Confirmer l\'acceptation' : '❌ Confirmer le refus'}
              </h3>
              <p className="text-gray-600 mb-6">
                {confirmAction.action === 'accept'
                  ? `Êtes-vous sûr de vouloir accepter la commande #${confirmAction.orderId.slice(0, 8)}?`
                  : `Êtes-vous sûr de vouloir refuser la commande #${confirmAction.orderId.slice(0, 8)}?`
                }
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCancelAction}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-medium transition"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmAction.action === 'accept' ? handleConfirmAccept : handleConfirmReject}
                  disabled={actioningOrder === confirmAction.orderId}
                  className={`flex-1 text-white px-4 py-2 rounded-lg font-medium transition flex items-center justify-center ${
                    confirmAction.action === 'accept'
                      ? 'bg-green-600 hover:bg-green-700 disabled:bg-green-400'
                      : 'bg-red-600 hover:bg-red-700 disabled:bg-red-400'
                  }`}
                >
                  {actioningOrder === confirmAction.orderId ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Traitement...
                    </>
                  ) : (
                    confirmAction.action === 'accept' ? '✅ Accepter' : '❌ Refuser'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrdersAdmin;
