# 📚 Exemples d'Utilisation - AddProduct & ProductService

## Table des matières
1. [Exemples de base](#exemples-de-base)
2. [Exemples avancés](#exemples-avancés)
3. [Gestion des erreurs](#gestion-des-erreurs)
4. [Scénarios réels](#scénarios-réels)

---

## Exemples de base

### Exemple 1: Upload simple d'un produit avec fichier image

```javascript
// Dans AddProduct.jsx ou un autre composant
import { addProductWithImage } from '../services/productService';

// Récupérer le fichier du formulaire
const formData = {
  productName: 'Laptop Gaming ASUS',
  price: 1599.99,
  description: 'Ordinateur gaming haute performance avec RTX 4080',
  stock: 5,
  category: 'Électronique',
  image: fileInputRef.current.files[0], // Objet File
};

// Appeler le service
try {
  const response = await addProductWithImage(formData);
  console.log('Succès!', response);
  // Afficher message de succès
} catch (err) {
  console.error('Erreur:', err.message);
  // Afficher message d'erreur
}
```

### Exemple 2: Ajouter un produit avec un lien image

```javascript
import { addProductWithLink } from '../services/productService';

const productData = {
  productName: 'iPhone 15 Pro',
  price: 1199.99,
  description: 'Dernier modèle Apple avec caméra 48MP',
  stock: 20,
  category: 'Électronique',
  imageLink: 'https://example.com/iphone15.jpg', // URL public
};

try {
  const response = await addProductWithLink(productData);
  console.log('Produit ajouté:', response.product);
} catch (err) {
  console.error('Erreur:', err.message);
}
```

### Exemple 3: Récupérer tous les produits

```javascript
import { getProducts } from '../services/productService';

const fetchAllProducts = async () => {
  try {
    const products = await getProducts();
    console.log('Produits récupérés:', products);
    
    // Afficher dans une liste
    products.forEach(product => {
      console.log(`- ${product.productName}: €${product.price}`);
    });
  } catch (err) {
    console.error('Erreur lors de la récupération:', err.message);
  }
};

// Appeler au montage du composant
useEffect(() => {
  fetchAllProducts();
}, []);
```

### Exemple 4: Valider le prix avant d'envoyer

```javascript
const handleProductSubmit = async (formData) => {
  // Valider le prix
  if (parseFloat(formData.price) <= 0) {
    setError('Le prix doit être positif');
    return;
  }

  if (parseInt(formData.stock) < 0) {
    setError('Le stock ne peut pas être négatif');
    return;
  }

  // Si validations OK, envoyer
  try {
    const response = await addProductWithImage(formData);
    setSuccess('Produit ajouté avec succès!');
  } catch (err) {
    setError(err.message);
  }
};
```

---

## Exemples avancés

### Exemple 5: Upload avec barre de progression (Fetch Events)

```javascript
// Note: Fetch n'a pas de suivi natif, mais vous pouvez l'implémenter
// avec ReadableStream ou XMLHttpRequest

const addProductWithProgress = async (formData, onProgress) => {
  const token = localStorage.getItem('authToken');
  const uploadData = new FormData();
  
  // Ajouter les champs
  uploadData.append('productName', formData.productName);
  uploadData.append('image', formData.image);
  // ... autres champs

  // Utiliser XMLHttpRequest pour la progression
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Écouter la progression
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const percentComplete = (e.loaded / e.total) * 100;
        onProgress(percentComplete);
        console.log(`Upload: ${percentComplete}%`);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        resolve(response);
      } else {
        reject(new Error('Erreur lors de l\'upload'));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Erreur réseau'));
    });

    xhr.open('POST', `${import.meta.env.VITE_API_URL}/api/products`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.send(uploadData);
  });
};

// Utilisation
const [uploadProgress, setUploadProgress] = useState(0);

const handleSubmit = async () => {
  try {
    await addProductWithProgress(formData, (progress) => {
      setUploadProgress(progress);
    });
    console.log('Upload terminé!');
  } catch (err) {
    console.error(err);
  }
};
```

### Exemple 6: Ajouter plusieurs produits en parallèle

```javascript
import { addProductWithImage, addProductWithLink } from '../services/productService';

const productsToAdd = [
  {
    productName: 'Laptop Dell',
    price: 999.99,
    description: 'Dell XPS 13',
    stock: 5,
    category: 'Électronique',
    image: file1,
  },
  {
    productName: 'Souris Logitech',
    price: 49.99,
    description: 'Souris sans fil',
    stock: 20,
    category: 'Électronique',
    image: file2,
  },
];

// Ajouter tous les produits en parallèle
const addMultipleProducts = async () => {
  try {
    const promises = productsToAdd.map(product => 
      addProductWithImage(product)
    );
    
    const results = await Promise.all(promises);
    console.log('Tous les produits ont été ajoutés:', results);
    
    // Afficher le compte
    console.log(`${results.length} produits ajoutés avec succès!`);
  } catch (err) {
    console.error(`Erreur lors de l'ajout multiple:`, err.message);
  }
};

// Appeler
addMultipleProducts();
```

### Exemple 7: Retry automatique en cas d'erreur

```javascript
const addProductWithRetry = async (formData, maxRetries = 3) => {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const response = await addProductWithImage(formData);
      console.log(`Succès au tentative ${attempt + 1}`);
      return response;
    } catch (err) {
      attempt++;
      console.warn(`Tentative ${attempt} échouée:`, err.message);

      if (attempt < maxRetries) {
        // Attendre avant de réessayer (délai exponentiel)
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`Réessai dans ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error(`Impossible d'ajouter le produit après ${maxRetries} tentatives`);
};

// Utilisation
try {
  const result = await addProductWithRetry(formData);
  console.log('Produit ajouté:', result.product);
} catch (err) {
  console.error('Échec:', err.message);
}
```

### Exemple 8: Convertir entre les modes (fichier → URL)

```javascript
// Scénario: L'utilisateur sélectionne d'abord un fichier,
// mais veut changer et utiliser une URL à la place

const handleModeChange = (newMode) => {
  if (newMode === 'link') {
    // Passer du mode fichier au mode lien
    setImageFile(null);
    setImageLink('');
    setImagePreview(null);
  } else {
    // Passer du mode lien au mode fichier
    setImageLink('');
    setImageFile(null);
    setImagePreview(null);
  }
  
  setImageMode(newMode);
};

// Dans le render
<label>
  <input
    type="radio"
    value="file"
    checked={imageMode === 'file'}
    onChange={(e) => handleModeChange(e.target.value)}
  />
  Mode fichier
</label>
```

### Exemple 9: Valider l'URL de l'image avant soumission

```javascript
const validateImageUrl = (url) => {
  try {
    new URL(url); // Vérifie si c'est une URL valide
    
    // Vérifier le type de fichier
    const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const hasValidExt = validExtensions.some(ext => url.toLowerCase().endsWith(ext));
    
    if (!hasValidExt) {
      console.warn('URL devrait terminer par', validExtensions.join(', '));
    }
    
    return true;
  } catch (err) {
    console.error('URL invalide:', url);
    return false;
  }
};

// Utilisation dans handleSubmit
if (imageMode === 'link') {
  if (!validateImageUrl(imageLink)) {
    setError('URL d\'image invalide');
    return;
  }
}
```

### Exemple 10: Mock vs Real - Switch dynamique

```javascript
// Créer une variable d'environnement pour contrôler
// Dans .env.local:
// VITE_USE_MOCK_API=true

const isMockMode = import.meta.env.VITE_USE_MOCK_API === 'true';

// Importer dynamiquement
const getProductService = () => {
  if (isMockMode) {
    return import('../services/productService.mock');
  } else {
    return import('../services/productService');
  }
};

// Utiliser
const handleSubmit = async (formData) => {
  const service = await getProductService();
  try {
    const response = await service.addProductWithImage(formData);
    console.log('Produit ajouté (mock:', isMockMode, '):', response);
  } catch (err) {
    console.error('Erreur:', err.message);
  }
};
```

---

## Gestion des erreurs

### Exemple 11: Afficher des messages d'erreur spécifiques

```javascript
const handleProductSubmit = async (formData) => {
  try {
    const response = await addProductWithImage(formData);
    setSuccess('✅ Produit ajouté avec succès!');
  } catch (err) {
    // Analyser le type d'erreur
    if (err.message.includes('Token')) {
      setError('❌ Vous devez vous connecter');
      navigate('/login');
    } else if (err.message.includes('prix')) {
      setError('❌ Informations de prix invalides');
    } else if (err.message.includes('réseau')) {
      setError('❌ Erreur de connexion - vérifiez votre internet');
    } else {
      setError(`❌ ${err.message}`);
    }
  }
};
```

### Exemple 12: Logger les erreurs pour le debug

```javascript
const addProductWithLogging = async (formData) => {
  const startTime = performance.now();
  
  try {
    console.log('[INFO] Envoi du produit...', formData);
    const response = await addProductWithImage(formData);
    const duration = performance.now() - startTime;
    console.log(`[SUCCESS] Produit ajouté en ${duration.toFixed(2)}ms`, response);
    return response;
  } catch (err) {
    const duration = performance.now() - startTime;
    console.error(`[ERROR] Après ${duration.toFixed(2)}ms:`, {
      message: err.message,
      stack: err.stack,
      formData: formData, // Pour replay
      timestamp: new Date().toISOString(),
    });
    throw err;
  }
};
```

### Exemple 13: Gérer les erreurs API spécifiques

```javascript
// Ajouter une fonction pour parser les erreurs API
const parseApiError = (error) => {
  // Si c'est une réponse d'erreur du serveur
  if (error.status === 400) {
    return 'Données invalides - vérifiez vos informations';
  } else if (error.status === 401) {
    return 'Authentification requise - veuillez vous connecter';
  } else if (error.status === 403) {
    return 'Vous n\'avez pas la permission d\'ajouter des produits';
  } else if (error.status === 409) {
    return 'Ce produit existe déjà';
  } else if (error.status === 500) {
    return 'Erreur serveur - veuillez réessayer plus tard';
  }
  
  return error.message || 'Une erreur est survenue';
};

// Utiliser dans le composant
const handleSubmit = async (formData) => {
  try {
    await addProductWithImage(formData);
  } catch (err) {
    const userFriendlyMessage = parseApiError(err);
    setError(userFriendlyMessage);
  }
};
```

---

## Scénarios réels

### Scénario 1: Ajouter un produit avec catégorie suggérée

```javascript
// Basé sur le nom du produit, suggérer une catégorie
const suggestCategory = (productName) => {
  const nameLower = productName.toLowerCase();
  
  if (nameLower.includes('ordinateur') || nameLower.includes('laptop')) {
    return 'Électronique';
  } else if (nameLower.includes('chemise') || nameLower.includes('pantalon')) {
    return 'Vêtements';
  } else if (nameLower.includes('pain') || nameLower.includes('fruit')) {
    return 'Alimentation';
  }
  
  return 'Autres';
};

// Dans le composant
const handleProductNameChange = (e) => {
  setProductName(e.target.value);
  
  // Auto-suggest category
  const suggested = suggestCategory(e.target.value);
  if (suggested !== 'Autres') {
    setCategory(suggested);
  }
};
```

### Scénario 2: Compresser l'image avant upload

```javascript
// Fonction de compression
const compressImage = async (file, maxWidth = 800, quality = 0.8) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calculer les nouvelles dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convertir en Blob
        canvas.toBlob(
          (blob) => {
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: file.lastModified,
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      
      img.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
  });
};

// Utilisation
const handleImageFileChange = async (e) => {
  const file = e.target.files[0];
  if (file) {
    // Compresser avant d'utiliser
    const compressedFile = await compressImage(file);
    setImageFile(compressedFile);
    console.log(`Image compressée: ${file.size} → ${compressedFile.size} bytes`);
  }
};
```

### Scénario 3: Vérifier la disponibilité du produit

```javascript
// Vérifier si le produit existe déjà
const checkProductExists = async (productName) => {
  try {
    const products = await getProducts();
    return products.some(p => 
      p.productName.toLowerCase() === productName.toLowerCase()
    );
  } catch (err) {
    console.error('Erreur lors de la vérification:', err);
    return false;
  }
};

// Dans handleSubmit
const handleSubmit = async (formData) => {
  // Vérifier avant d'envoyer
  const exists = await checkProductExists(formData.productName);
  if (exists) {
    setError(`Le produit "${formData.productName}" existe déjà`);
    return;
  }
  
  // Continuer avec l'ajout
  try {
    await addProductWithImage(formData);
    setSuccess('Produit ajouté!');
  } catch (err) {
    setError(err.message);
  }
};
```

### Scénario 4: Ajouter un produit avec réduction

```javascript
// Ajouter un champ de réduction (optionnel)
const handleAddWithDiscount = async (formData) => {
  // Calculer le prix réduit si fourni
  if (formData.discount && formData.discount > 0) {
    const discountAmount = (formData.price * formData.discount) / 100;
    const finalPrice = formData.price - discountAmount;
    
    // Mettre à jour le prix
    formData.description += `\n🏷️ Réduction: -${formData.discount}% (€${finalPrice.toFixed(2)})`;
  }
  
  try {
    const response = await addProductWithImage(formData);
    return response;
  } catch (err) {
    console.error('Erreur:', err);
  }
};
```

### Scénario 5: Ajouter un produit avec tags/SKU

```javascript
// Étendre productData avec des champs personnalisés
const addProductWithMetadata = async (formData) => {
  const metadata = {
    ...formData,
    sku: `PRD-${Date.now()}`, // Générer un SKU unique
    tags: formData.productName.split(' '), // Tags basés sur le nom
    createdBy: userInfo.id,
    createdAt: new Date().toISOString(),
  };
  
  try {
    const response = await addProductWithLink({
      ...metadata,
      imageLink: formData.imageLink,
    });
    
    console.log('Produit créé avec métadonnées:', response.product);
    return response;
  } catch (err) {
    console.error('Erreur:', err);
  }
};
```

---

## Bonnes pratiques

### ✅ À faire:

```javascript
// ✅ Valider AVANT d'envoyer
if (!productName.trim()) {
  setError('Nom requis');
  return;
}

// ✅ Utiliser try-catch
try {
  await addProductWithImage(formData);
} catch (err) {
  setError(err.message);
}

// ✅ Afficher un loading état
<button disabled={isLoading}>
  {isLoading ? 'Ajout...' : 'Ajouter'}
</button>

// ✅ Réinitialiser après succès
setSuccess('Succès!');
resetForm();
```

### ❌ À éviter:

```javascript
// ❌ Envoyer sans validation
await addProductWithImage(formData); // Peut échouer!

// ❌ Pas de gestion d'erreur
const response = await addProductWithImage(formData);

// ❌ Bloquer l'interface
<button disabled={false}>Ajouter</button> // Pas de loading!

// ❌ Laisser les données après succès
// Le formulaire reste rempli - confus pour l'utilisateur
```

---

Generated 2024 - AddProduct Examples v1.0
