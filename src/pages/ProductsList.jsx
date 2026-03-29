import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, deleteProduct, getImageUrl, normalizeProducts } from '../services/productService';
import ProductModal from '../components/ProductModal';

/**
 * Composant ProductsList - Affiche la liste des produits avec filtrage
 * Permet de voir détails, modifier et supprimer les produits
 */
function ProductsList() {
  // États pour les produits
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  
  // États pour les filtres
  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    category: '',
  });

  // États pour les categories disponibles
  const [categories, setCategories] = useState([]);

  // États pour l'UI
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' ou 'table'
  
  // États pour le modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('view'); // 'view' ou 'edit'
  
  // États pour la suppression
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // États pour le tri
  const [sortBy, setSortBy] = useState('name'); // 'name', 'price', 'stock'
  const [sortOrder, setSortOrder] = useState('asc');

  const navigate = useNavigate();

  /**
   * Charge les produits au montage du composant
   */
  useEffect(() => {
    loadProducts();
  }, []);

  /**
   * Applique les filtres et le tri quand les produits changent ou les filtres changent
   */
  useEffect(() => {
    applyFiltersAndSort();
  }, [products, filters, sortBy, sortOrder]);

  /**
   * Charge tous les produits depuis l'API
   */
  const loadProducts = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      console.log('📦 Chargement des produits...');
      const data = await getProducts();
      console.log('✅ Réponse brute de l\'API:', data);
      console.log('📊 Nombre de produits reçus:', Array.isArray(data) ? data.length : 0);
      
      if (Array.isArray(data) && data.length > 0) {
        console.log('🔍 Premier produit brut:', data[0]);
        console.log('  - a "id"?', !!data[0].id);
        console.log('  - a "_id"?', !!data[0]._id);
      }
      
      // Normaliser les produits (gérer id et _id)
      const normalizedData = normalizeProducts(data);
      console.log('✅ Produits normalisés:', normalizedData);
      
      if (Array.isArray(normalizedData) && normalizedData.length > 0) {
        console.log('🔍 Premier produit après normalisation:', normalizedData[0]);
        console.log('  - id final:', normalizedData[0].id);
      }
      
      setProducts(Array.isArray(normalizedData) ? normalizedData : []);
      
      // Extraire les catégories uniques
      if (Array.isArray(normalizedData)) {
        const uniqueCategories = [...new Set(normalizedData.map(p => p.category))].filter(Boolean).sort();
        console.log('📂 Catégories détectées:', uniqueCategories);
        setCategories(uniqueCategories);
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement:', err);
      setError(err.message || 'Erreur lors du chargement des produits');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Applique les filtres et le tri
   */
  const applyFiltersAndSort = () => {
    let result = [...products];
    console.log('🔄 Début du filtrage. Produits initiaux:', result.length);
    console.log('🔍 Filtres actifs:', filters);

    // Appliquer les filtres
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(p => 
        p.productName?.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower)
      );
      console.log('  → Après filtre texte:', result.length);
    }

    if (filters.minPrice) {
      result = result.filter(p => p.price >= parseFloat(filters.minPrice));
      console.log('  → Après filtre prix min:', result.length);
    }

    if (filters.maxPrice) {
      result = result.filter(p => p.price <= parseFloat(filters.maxPrice));
      console.log('  → Après filtre prix max:', result.length);
    }

    if (filters.category) {
      result = result.filter(p => p.category === filters.category);
      console.log('  → Après filtre catégorie:', result.length);
    }

    // Appliquer le tri
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'price':
          aValue = a.price || 0;
          bValue = b.price || 0;
          break;
        case 'stock':
          aValue = a.stock || 0;
          bValue = b.stock || 0;
          break;
        case 'name':
        default:
          aValue = a.productName?.toLowerCase() || '';
          bValue = b.productName?.toLowerCase() || '';
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    console.log('✨ Résultat final après tri:', result.length);
    setFilteredProducts(result);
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
  };

  /**
   * Réinitialise tous les filtres
   */
  const resetFilters = () => {
    setFilters({
      search: '',
      minPrice: '',
      maxPrice: '',
      category: '',
    });
    setSortBy('name');
    setSortOrder('asc');
  };

  /**
   * Ouvre le modal pour voir les détails
   */
  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setModalMode('view');
    setIsModalOpen(true);
  };

  /**
   * Ouvre le modal pour éditer
   */
  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  /**
   * Ferme le modal
   */
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  /**
   * Gère la sauvegarde après édition
   */
  const handleProductSaved = () => {
    setSuccessMessage('✅ Produit modifié avec succès');
    setTimeout(() => setSuccessMessage(''), 3000);
    loadProducts();
    handleCloseModal();
  };

  /**
   * Demande la confirmation avant suppression
   */
  const handleDeleteClick = (product) => {
    setDeleteConfirm(product);
  };

  /**
   * Confirme la suppression
   */
  const handleConfirmDelete = async () => {
    console.log('id du produit à supprimer:', deleteConfirm?.id);
    if (!deleteConfirm || !deleteConfirm.id) {
      setError('Erreur: ID du produit non trouvé');
      return;
    }

    setIsDeleting(true);
    setError('');

    try {
      console.log('🗑️ Suppression du produit avec ID:', deleteConfirm.id);
      await deleteProduct(deleteConfirm.id);
      console.log('✅ Produit supprimé avec succès');
      setSuccessMessage('✅ Produit supprimé avec succès');
      setTimeout(() => setSuccessMessage(''), 3000);
      setDeleteConfirm(null);
      loadProducts();
    } catch (err) {
      console.error('❌ Erreur lors de la suppression:', err);
      setError(err.message || 'Erreur lors de la suppression');
    } finally {
      setIsDeleting(false);
    }
  };

  /**
   * Annule la suppression
   */
  const handleCancelDelete = () => {
    setDeleteConfirm(null);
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
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📦 Gestion des Produits</h1>
          <p className="text-gray-600">{filteredProducts.length} produit(s) trouvé(s)</p>
          
          {/* Panneau debug */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-gray-600">
            <div className="flex gap-6 flex-wrap">
              <div>📊 Total produits: <strong>{products.length}</strong></div>
              <div>🔎 Filtrés: <strong>{filteredProducts.length}</strong></div>
              <div>⏱️ Chargement: <strong>{isLoading ? 'Oui' : 'Non'}</strong></div>
            </div>
          </div>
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
          <h2 className="text-lg font-semibold text-gray-800 mb-4">🔍 Filtrer les produits</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Recherche */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Recherche
              </label>
              <input
                type="text"
                name="search"
                placeholder="Nom, description..."
                value={filters.search}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Prix minimum */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prix min (€)
              </label>
              <input
                type="number"
                name="minPrice"
                placeholder="0"
                min="0"
                step="10"
                value={filters.minPrice}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Prix maximum */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prix max (€)
              </label>
              <input
                type="number"
                name="maxPrice"
                placeholder="9999"
                min="0"
                step="10"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Catégorie */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catégorie
              </label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Toutes les catégories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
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

          {/* Options de tri et vue */}
          <div className="mt-4 flex flex-wrap gap-4 items-center">
            {/* Tri */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Trier par:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="name">Nom</option>
                <option value="price">Prix</option>
                <option value="stock">Stock</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-2 py-1 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg text-sm font-medium"
              >
                {sortOrder === 'asc' ? '▲' : '▼'}
              </button>
            </div>

            {/* Mode de vue */}
            <div className="flex gap-2 ml-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === 'grid'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                📊 Grille
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                📋 Tableau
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
              <p className="text-gray-600">Chargement des produits...</p>
            </div>
          </div>
        )}

        {/* Affichage des produits - Mode Grille */}
        {!isLoading && viewMode === 'grid' && (
          <>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">Aucun produit trouvé avec ces critères</p>
                <button
                  onClick={resetFilters}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-lg shadow-lg hover:shadow-xl transition overflow-hidden">
                    {/* Image */}
                    <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                      {product.image || product.imageLink ? (
                        <img
                          src={getImageUrl(product.imageLink || product.image)}
                          alt={product.productName}
                          className="w-full h-full object-cover hover:scale-110 transition"
                        />
                      ) : (
                        <div className="text-gray-400 text-center">
                          <p>Pas d'image</p>
                        </div>
                      )}
                    </div>

                    {/* Contenu */}
                    <div className="p-4">
                      {/* Nom */}
                      <h3 className="text-lg font-semibold text-gray-800 mb-1 line-clamp-2">
                        {product.productName}
                      </h3>

                      {/* Catégorie */}
                      <p className="text-sm text-gray-500 mb-2">
                        {product.category}
                      </p>

                      {/* Prix et Stock */}
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-2xl font-bold text-green-600">
                          €{product.price?.toFixed(2) || '0.00'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          product.stock > 0
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          Stock: {product.stock}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDetails(product)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-medium text-sm transition"
                        >
                          👁️ Détails
                        </button>
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded-lg font-medium text-sm transition"
                        >
                          ✏️ Éditer
                        </button>
                        <button
                          onClick={() => handleDeleteClick(product)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg font-medium text-sm transition"
                        >
                          🗑️ Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Affichage des produits - Mode Tableau */}
        {!isLoading && viewMode === 'table' && (
          <>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">Aucun produit trouvé avec ces critères</p>
                <button
                  onClick={resetFilters}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Produit</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Catégorie</th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-gray-800">Prix</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Stock</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product, index) => (
                      <tr key={product.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 text-sm text-gray-800 font-medium">{product.productName}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{product.category}</td>
                        <td className="px-6 py-4 text-sm text-right font-semibold text-green-600">
                          €{product.price?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-6 py-4 text-sm text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            product.stock > 0
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleViewDetails(product)}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                              title="Voir détails"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="text-yellow-600 hover:text-yellow-800 font-medium"
                              title="Éditer"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteClick(product)}
                              className="text-red-600 hover:text-red-800 font-medium"
                              title="Supprimer"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* Modal */}
        {isModalOpen && selectedProduct && (
          <ProductModal
            product={selectedProduct}
            mode={modalMode}
            onClose={handleCloseModal}
            onSave={handleProductSaved}
          />
        )}

        {/* Confirmation de suppression */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">⚠️ Confirmation de suppression</h3>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer le produit <strong>"{deleteConfirm.productName}"</strong>?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCancelDelete}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-medium transition"
                >
                  Annuler
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-4 py-2 rounded-lg font-medium transition flex items-center justify-center"
                >
                  {isDeleting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Suppression...
                    </>
                  ) : (
                    'Supprimer'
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

export default ProductsList;
