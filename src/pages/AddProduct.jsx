import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addProductWithImage, addProductWithLink } from '../services/productService';

/**
 * Composant "Ajouter Produit" - Permet d'ajouter un nouveau produit
 * Gère deux modes: upload fichier image OU lien image
 */
function AddProduct() {
  // États du formulaire
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('Électronique');
  const [imageFile, setImageFile] = useState(null);
  const [imageLink, setImageLink] = useState('');
  const [imageMode, setImageMode] = useState('file'); // 'file' ou 'link'
  
  // États UI
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  
  const navigate = useNavigate();

  // Liste des catégories disponibles
  const categories = [
    'Électronique',
    'Vêtements',
    'Alimentation',
    'Maison',
    'Sports',
    'Livres',
    'Autres',
  ];

  /**
   * Gère le changement du fichier image
   */
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setError('');

      // Affiche un aperçu de l'image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  /**
   * Gère le changement du lien image
   */
  const handleImageLinkChange = (e) => {
    setImageLink(e.target.value);
    setError('');
    if (e.target.value) {
      setImagePreview(e.target.value);
    }
  };

  /**
   * Valide le formulaire
   */
  const validateForm = () => {
    // Valide les champs obligatoires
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

    // Valide l'image (fichier OU lien)
    if (imageMode === 'file' && !imageFile) {
      setError('Veuillez sélectionner une image');
      return false;
    }

    if (imageMode === 'link' && !imageLink.trim()) {
      setError('Veuillez entrer un lien d\'image');
      return false;
    }

    return true;
  };

  /**
   * Réinitialise le formulaire
   */
  const resetForm = () => {
    setProductName('');
    setPrice('');
    setDescription('');
    setStock('');
    setCategory('Électronique');
    setImageFile(null);
    setImageLink('');
    setImagePreview(null);
    setError('');
  };

  /**
   * Gère la soumission du formulaire
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Valide le formulaire
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      let response;

      // Cas 1: Upload fichier image
      if (imageMode === 'file' && imageFile) {
        response = await addProductWithImage({
          productName,
          price: parseFloat(price),
          description,
          stock: parseInt(stock),
          category,
          image: imageFile,
        });
      } 
      // Cas 2: Lien image
      else if (imageMode === 'link' && imageLink) {
        response = await addProductWithLink({
          productName,
          price: parseFloat(price),
          description,
          stock: parseInt(stock),
          category,
          imageLink,
        });
      }

      // Affiche le message de succès
      setSuccess('✅ Produit ajouté avec succès!');
      
      // Réinitialise le formulaire
      resetForm();

      // Redirige vers le dashboard après 2 secondes
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (err) {
      setError(err.message || 'Erreur lors de l\'ajout du produit');
      console.error('Erreur:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Vérifie si les champs obligatoires sont remplis
  const isFormValid = 
    productName.trim() !== '' &&
    price !== '' &&
    description.trim() !== '' &&
    stock !== '' &&
    ((imageMode === 'file' && imageFile) || (imageMode === 'link' && imageLink.trim() !== ''));

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* En-tête */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-green-600 hover:text-green-700 font-medium mb-4"
          >
            ← Retour au Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Ajouter un Produit</h1>
          <p className="text-gray-600">Remplissez le formulaire ci-dessous pour ajouter un nouveau produit</p>
        </div>

        {/* Carte du formulaire */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          
          {/* Message d'erreur */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">⚠️ {error}</p>
            </div>
          )}

          {/* Message de succès */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-sm font-medium">{success}</p>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Nom du produit */}
            <div>
              <label htmlFor="productName" className="block text-sm font-medium text-gray-700 mb-2">
                Nom du produit *
              </label>
              <input
                id="productName"
                type="text"
                placeholder="Ex: Laptop Pro 15"
                value={productName}
                onChange={(e) => {
                  setProductName(e.target.value);
                  setError('');
                }}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
              />
            </div>

            {/* Grille: Prix et Stock */}
            <div className="grid grid-cols-2 gap-4">
              {/* Prix */}
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                  Prix (€) *
                </label>
                <input
                  id="price"
                  type="number"
                  placeholder="999.99"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setError('');
                  }}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
                />
              </div>

              {/* Stock */}
              <div>
                <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">
                  Stock (quantité) *
                </label>
                <input
                  id="stock"
                  type="number"
                  placeholder="50"
                  min="0"
                  value={stock}
                  onChange={(e) => {
                    setStock(e.target.value);
                    setError('');
                  }}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                placeholder="Décrivez le produit..."
                rows="4"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError('');
                }}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
              />
            </div>

            {/* Catégorie */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Catégorie
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Sélection du mode image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Image du produit *
              </label>
              <div className="flex gap-4 mb-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="file"
                    checked={imageMode === 'file'}
                    onChange={(e) => {
                      setImageMode(e.target.value);
                      setError('');
                    }}
                    disabled={isLoading}
                    className="mr-2"
                  />
                  <span className="text-gray-700">Télécharger un fichier</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="link"
                    checked={imageMode === 'link'}
                    onChange={(e) => {
                      setImageMode(e.target.value);
                      setError('');
                    }}
                    disabled={isLoading}
                    className="mr-2"
                  />
                  <span className="text-gray-700">Utiliser un lien</span>
                </label>
              </div>

              {/* Mode fichier */}
              {imageMode === 'file' && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
                />
              )}

              {/* Mode lien */}
              {imageMode === 'link' && (
                <input
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={imageLink}
                  onChange={handleImageLinkChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-100"
                />
              )}
            </div>

            {/* Aperçu de l'image */}
            {imagePreview && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Aperçu de l'image:</p>
                <img
                  src={imagePreview}
                  alt="Aperçu"
                  className="h-48 w-48 object-cover rounded-lg border border-gray-300"
                />
              </div>
            )}

            {/* Boutons */}
            <div className="flex gap-3 mt-6">
              <button
                type="submit"
                disabled={!isFormValid || isLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Ajout en cours...
                  </>
                ) : (
                  '✓ Ajouter le produit'
                )}
              </button>
              
              <button
                type="button"
                onClick={resetForm}
                disabled={isLoading}
                className="px-6 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-800 font-semibold py-3 rounded-lg transition disabled:cursor-not-allowed"
              >
                Réinitialiser
              </button>
            </div>

            {/* Aide */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              <p>💡 <strong>Astuce:</strong> Tous les champs marqués d'un * sont obligatoires. Le prix et le stock doivent être positifs.</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddProduct;
