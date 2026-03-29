/**
 * Service Mock API pour les produits (pour le développement)
 * Simule une réponse API sans backend réel
 */

/**
 * Simule l'ajout d'un produit avec fichier image
 * @param {Object} formData - Données du formulaire
 * @returns {Promise<Object>} Réponse simulée
 */
export const addProductWithImage = async (formData) => {
  // Simule un délai réseau (1-2 secondes)
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 1000 + 1000));

  return {
    success: true,
    message: 'Produit ajouté avec succès',
    product: {
      id: Math.random().toString(36).substr(2, 9),
      productName: formData.productName,
      price: formData.price,
      description: formData.description,
      stock: formData.stock,
      category: formData.category,
      image: 'mock-image.jpg',
      uploadDate: new Date().toISOString(),
    },
  };
};

/**
 * Simule l'ajout d'un produit avec lien image
 * @param {Object} productData - Données du produit
 * @returns {Promise<Object>} Réponse simulée
 */
export const addProductWithLink = async (productData) => {
  // Simule un délai réseau (1-2 secondes)
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 1000 + 1000));

  return {
    success: true,
    message: 'Produit ajouté avec succès',
    product: {
      id: Math.random().toString(36).substr(2, 9),
      productName: productData.productName,
      price: productData.price,
      description: productData.description,
      stock: productData.stock,
      category: productData.category,
      imageLink: productData.imageLink,
      uploadDate: new Date().toISOString(),
    },
  };
};

/**
 * Simule la récupération de la liste des produits
 * @returns {Promise<Array>} Liste simulée de produits
 */
export const getProducts = async () => {
  // Simule un délai réseau
  await new Promise((resolve) => setTimeout(resolve, 500));

  return [
    {
      id: '1',
      productName: 'Laptop Pro 15',
      price: 1299.99,
      description: 'Ordinateur portable haute performance',
      stock: 10,
      category: 'Électronique',
      image: 'laptop.jpg',
    },
    {
      id: '2',
      productName: 'Souris Bluetooth',
      price: 29.99,
      description: 'Souris sans fil silencieuse',
      stock: 50,
      category: 'Électronique',
      image: 'mouse.jpg',
    },
  ];
};
