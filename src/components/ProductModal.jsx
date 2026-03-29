import { useState, useEffect } from 'react';
import { updateProduct, getImageUrl } from '../services/productService';

/**
 * Composant ProductModal - Affiche détails et permet l'édition
 * Utilisé en modal pour voir ou modifier un produit
 */
function ProductModal({ product, mode, onClose, onSave }) {
  // États du formulaire (mode édition)
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // États UI
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([
    'Électronique',
    'Vêtements',
    'Alimentation',
    'Maison',
    'Sports',
    'Livres',
    'Autres',
  ]);

  /**
   * Initialise le formulaire au montage ou quand le produit change
   */
  useEffect(() => {
    if (product) {
      setProductName(product.productName || '');
      setPrice(product.price || '');
      setDescription(product.description || '');
      setStock(product.stock || '');
      setCategory(product.category || 'Autres');
      setImagePreview(product.imageLink || product.image || '');
    }
  }, [product]);

  /**
   * Gère le changement du fichier image
   */
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setError('');

      // Créer un aperçu
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  /**
   * Valide le formulaire
   */
  const validateForm = () => {
    if (!productName.trim()) {
      setError('Le nom du produit est obligatoire');
      return false;
    }

    if (!price || parseFloat(price) <= 0) {
      setError('Le prix doit être un nombre positif');
      return false;
    }

    if (!description.trim()) {
      setError('La description est obligatoire');
      return false;
    }

    if (!stock || parseInt(stock) < 0) {
      setError('Le stock doit être un nombre positif ou zéro');
      return false;
    }

    return true;
  };

  /**
   * Gère la soumission du formulaire (édition)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const updateData = {
        productName,
        price: parseFloat(price),
        description,
        stock: parseInt(stock),
        category,
      };

      // Ajouter l'image si elle a été modifiée
      if (imageFile) {
        updateData.image = imageFile;
      }

      await updateProduct(product.id, updateData);
      onSave();
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour');
      console.error('Erreur:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl my-8">
        
        {/* En-tête */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">
            {mode === 'view' ? '👁️ Détails du produit' : '✏️ Modifier le produit'}
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-1 transition"
          >
            ✕
          </button>
        </div>

        {/* Contenu */}
        <div className="max-h-96 overflow-y-auto p-6">
          
          {/* Message d'erreur */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">⚠️ {error}</p>
            </div>
          )}

          {/* Mode Visualisation */}
          {mode === 'view' && (
            <div className="space-y-6">
              {/* Image */}
              {imagePreview && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Image</p>
                  <img
                    src={getImageUrl(imagePreview)}
                    alt={productName}
                    className="h-48 w-full object-cover rounded-lg"
                  />
                </div>
              )}

              {/* Détails */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Nom</p>
                  <p className="text-lg font-semibold text-gray-800">{productName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Prix</p>
                  <p className="text-2xl font-bold text-green-600">€{parseFloat(price).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Catégorie</p>
                  <p className="text-lg font-semibold text-gray-800">{category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Stock</p>
                  <p className={`text-lg font-semibold ${stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stock} unité(s)
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm text-gray-600 mb-1">Description</p>
                <p className="text-gray-800 leading-relaxed">{description}</p>
              </div>

              {/* Date d'ajout */}
              {product.createdAt && (
                <div className="text-xs text-gray-500">
                  Ajouté le: {new Date(product.createdAt).toLocaleDateString('fr-FR')}
                </div>
              )}
            </div>
          )}

          {/* Mode Édition */}
          {mode === 'edit' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du produit *
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => {
                    setProductName(e.target.value);
                    setError('');
                  }}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Grille: Prix et Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prix (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      setError('');
                    }}
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => {
                      setStock(e.target.value);
                      setError('');
                    }}
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catégorie
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setError('');
                  }}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Changer l'image (optionnel)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Aperçu image */}
              {imagePreview && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Aperçu</p>
                  <img
                    src={getImageUrl(imagePreview)}
                    alt="Aperçu"
                    className="h-32 w-32 object-cover rounded-lg"
                  />
                </div>
              )}
            </form>
          )}
        </div>

        {/* Pied de page (boutons) */}
        <div className="bg-gray-50 px-6 py-4 border-t flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg font-medium transition"
          >
            {mode === 'view' ? 'Fermer' : 'Annuler'}
          </button>
          
          {mode === 'edit' && (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sauvegarde...
                </>
              ) : (
                '✓ Sauvegarder'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
