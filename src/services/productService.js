/**
 * Service API pour les produits
 * Gère la création et la gestion des produits avec upload image ou lien image
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Construit l'URL complète d'une image produit
 * Gère les chemins relatifs (uploads du serveur), les URLs absolues (liens externes) et les data URLs
 * @param {string} imagePath - Chemin ou URL de l'image
 * @returns {string} URL complète de l'image
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  
  // Si c'est une data URL (aperçu), la retourner telle quelle
  if (imagePath.startsWith('data:')) {
    return imagePath;
  }
  
  // Si c'est déjà une URL absolue (commence par http), la retourner telle quelle
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Sinon, c'est un chemin relatif - le préfixer avec l'URL du serveur
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${API_BASE_URL}${cleanPath}`;
};

/**
 * Normalise un produit - s'assure qu'il a une propriété 'id'
 * Gère les formats: {id: ...} et {_id: ...} (MongoDB)
 * @param {Object} product - Produit brut de l'API
 * @returns {Object} Produit normalisé avec propriété 'id'
 */
export const normalizeProduct = (product) => {
  if (!product) {
    console.warn('⚠️ Produit vide reçu');
    return product;
  }
  
  // Si le produit a déjà 'id' et c'est pas vide
  if (product.id && typeof product.id === 'string' && product.id.length > 0) {
    console.log('✅ Produit déjà normalisé - id:', product.id);
    return product;
  }
  
  // Si le produit a '_id' (MongoDB), le copier vers 'id'
  if (product._id) {
    console.log('🔄 Conversion _id → id:', product._id);
    const normalized = {
      ...product,
      id: product._id.toString(), // S'assurer que c'est une string
    };
    console.log('✅ Produit normalisé - id:', normalized.id);
    return normalized;
  }
  
  // Cas limite: ni 'id' ni '_id'
  console.warn('⚠️ Produit sans id ni _id:', product);
  return product;
};

/**
 * Normalise un tableau de produits
 * @param {Array} products - Tableau de produits bruts
 * @returns {Array} Tableau de produits normalisés
 */
export const normalizeProducts = (products) => {
  if (!Array.isArray(products)) {
    console.warn('⚠️ normalizeProducts: pas un array, type:', typeof products);
    return [];
  }
  
  console.log(`🔄 Normalisation de ${products.length} produit(s)...`);
  const normalized = products.map((p, index) => {
    console.log(`  Produit ${index + 1}:`, p._id ? `_id=${p._id}` : `id=${p.id}`);
    return normalizeProduct(p);
  });
  
  console.log(`✅ ${normalized.length} produit(s) normalisé(s)`);
  return normalized;
};

/**
 * Récupère le token JWT du localStorage
 * @returns {string|null} Token JWT or null
 */
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Ajoute un produit avec upload de fichier image
 * @param {Object} formData - Contient tous les champs du formulaire
 * @param {File} formData.image - Fichier image
 * @param {string} formData.productName - Nom du produit
 * @param {number} formData.price - Prix du produit
 * @param {string} formData.description - Description
 * @param {number} formData.stock - Quantité en stock
 * @param {string} formData.category - Catégorie
 * @returns {Promise<Object>} Réponse du serveur
 */
export const addProductWithImage = async (formData) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    // Crée un FormData pour l'upload multipart
    const uploadData = new FormData();
    uploadData.append('productName', formData.productName);
    uploadData.append('price', formData.price);
    uploadData.append('description', formData.description);
    uploadData.append('stock', formData.stock);
    uploadData.append('category', formData.category);
    uploadData.append('image', formData.image);

    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: uploadData, // FormData automatiquement converti en multipart/form-data
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur lors de l\'ajout du produit');
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || 'Erreur lors de l\'ajout du produit');
  }
};

/**
 * Ajoute un produit avec lien image (JSON)
 * @param {Object} productData - Données du produit
 * @param {string} productData.productName - Nom du produit
 * @param {number} productData.price - Prix
 * @param {string} productData.description - Description
 * @param {number} productData.stock - Stock
 * @param {string} productData.category - Catégorie
 * @param {string} productData.imageLink - Lien de l'image
 * @returns {Promise<Object>} Réponse du serveur
 */
export const addProductWithLink = async (productData) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur lors de l\'ajout du produit');
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || 'Erreur lors de l\'ajout du produit');
  }
};

/**
 * Récupère la liste des produits avec filtres optionnels
 * @param {Object} filters - Filtres optionnels
 * @param {number} filters.minPrice - Prix minimum
 * @param {number} filters.maxPrice - Prix maximum
 * @param {string} filters.category - Catégorie
 * @param {string} filters.search - Recherche texte
 * @returns {Promise<Array>} Liste des produits filtrés
 */
export const getProducts = async (filters = {}) => {
  try {
    const token = getAuthToken();
    console.log('🔐 Token JWT présent:', !!token);
    
    // Construire l'URL avec les paramètres de filtrage
    const params = new URLSearchParams();
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);

    const queryString = params.toString();
    const url = `${API_BASE_URL}/api/products${queryString ? '?' + queryString : ''}`;
    console.log('🌐 URL appelée:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📡 Réponse API - Status:', response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Erreur API:', errorData);
      throw new Error('Erreur lors de la récupération des produits');
    }

    const data = await response.json();
    console.log('📥 Réponse brute complète:', data);
    console.log('📥 Type de réponse:', typeof data);
    console.log('📥 Est un array?', Array.isArray(data));
    
    // Si la réponse est un objet avec une clé "data" ou "products"
    let products = data;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      console.log('⚠️ Réponse est un objet, cherchant un array...');
      
      // Essayer plusieurs clés possibles
      if (data.data && Array.isArray(data.data)) {
        products = data.data;
        console.log('✅ Trouvé dans data.data');
      } else if (data.products && Array.isArray(data.products)) {
        products = data.products;
        console.log('✅ Trouvé dans data.products');
      } else if (data.result && Array.isArray(data.result)) {
        products = data.result;
        console.log('✅ Trouvé dans data.result');
      } else {
        console.warn('⚠️ Impossible de trouver array. Clés disponibles:', Object.keys(data));
        products = [];
      }
    }
    
    console.log('✅ Produits à retourner:', products);
    console.log('✅ Nombre de produits:', Array.isArray(products) ? products.length : 0);
    
    return Array.isArray(products) ? products : [];
  } catch (error) {
    console.error('💥 Exception:', error);
    throw new Error(error.message || 'Erreur lors de la récupération des produits');
  }
};

/**
 * Récupère un produit par son ID
 * @param {string} productId - ID du produit
 * @returns {Promise<Object>} Données du produit
 */
export const getProductById = async (productId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur lors de la récupération du produit');
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || 'Erreur lors de la récupération du produit');
  }
};

/**
 * Met à jour un produit
 * @param {string} productId - ID du produit
 * @param {Object} updateData - Données à mettre à jour
 * @returns {Promise<Object>} Produit mis à jour
 */
export const updateProduct = async (productId, updateData) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    // Créer un FormData si une nouvelle image est présente
    let body;
    let headers = {
      'Authorization': `Bearer ${token}`,
    };

    if (updateData.image instanceof File) {
      // Mode multipart pour le nouvelle image
      const formData = new FormData();
      formData.append('productName', updateData.productName);
      formData.append('price', updateData.price);
      formData.append('description', updateData.description);
      formData.append('stock', updateData.stock);
      formData.append('category', updateData.category);
      formData.append('image', updateData.image);
      
      body = formData;
      // Ne pas définir Content-Type, le navigateur le fera
    } else {
      // Mode JSON pour les modifications sans image
      body = JSON.stringify(updateData);
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
      method: 'PUT',
      headers,
      body,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour du produit');
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || 'Erreur lors de la mise à jour du produit');
  }
};

/**
 * Supprime un produit
 * @param {string} productId - ID du produit
 * @returns {Promise<Object>} Réponse du serveur
 */
export const deleteProduct = async (productId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Token d\'authentification non trouvé. Veuillez vous connecter.');
    }

    const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur lors de la suppression du produit');
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || 'Erreur lors de la suppression du produit');
  }
};
