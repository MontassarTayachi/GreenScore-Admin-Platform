# 💡 Exemples - Liste des Produits & Service CRUD

## Table des matières
1. [Exemples de filtrage](#exemples-de-filtrage)
2. [Exemples CRUD](#exemples-crud)
3. [Exemples de UI/UX](#exemples-de-uiux)
4. [Cas avancés](#cas-avancés)
5. [Gestion des erreurs](#gestion-des-erreurs)
6. [Optimisations](#optimisations)

---

## Exemples de filtrage

### Exemple 1: Filtrer les produits en temps réel

```javascript
const handleSearchChange = (e) => {
  setFilters(prev => ({
    ...prev,
    search: e.target.value
  }));
  // applyFiltersAndSort() s'exécute automatiquement via useEffect
};

// Dans le JSX:
<input
  type="text"
  placeholder="Chercher..."
  onChange={handleSearchChange}
/>
```

**Résultat**: Les produits se filtrent au fur et à mesure de la saisie

---

### Exemple 2: Filtrer par plage de prix

```javascript
const handlePriceFilter = (minPrice, maxPrice) => {
  setFilters(prev => ({
    ...prev,
    minPrice: minPrice || '',
    maxPrice: maxPrice || ''
  }));
};

// Utilisation:
handlePriceFilter(100, 1000);  // 100€ à 1000€
handlePriceFilter(100, '');    // Minimum 100€, pas de maximum
handlePriceFilter('', 500);    // Maximum 500€
```

---

### Exemple 3: Combinaison complète de filtres

```javascript
const applyComplexFilters = () => {
  setFilters({
    search: 'Laptop',
    minPrice: '500',
    maxPrice: '2000',
    category: 'Électronique'
  });
};

// Résultat:
// - Produits contenant "Laptop" dans le nom/description
// - Avec prix entre 500€ et 2000€
// - Catégorie "Électronique"
```

---

### Exemple 4: Filtre avec catégories dynamiques

```javascript
useEffect(() => {
  if (Array.isArray(products)) {
    const uniqueCategories = [
      ...new Set(products.map(p => p.category))
    ].filter(Boolean).sort();
    
    setCategories(uniqueCategories);
  }
}, [products]);

// Utilisation:
<select value={filters.category} onChange={handleFilterChange}>
  <option value="">Toutes les catégories</option>
  {categories.map(cat => (
    <option key={cat} value={cat}>{cat}</option>
  ))}
</select>
```

---

## Exemples CRUD

### Exemple 1: Charger les produits au démarrage

```javascript
useEffect(() => {
  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
      setSuccess('✅ Produits chargés!');
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement');
      console.error('Erreur:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  fetchData();
}, []);  // S'exécute une seule fois au montage
```

---

### Exemple 2: Recharger après modification

```javascript
const reloadProducts = async () => {
  setIsLoading(true);
  
  try {
    const data = await getProducts();
    setProducts(data);
    setSuccess('✅ Données mises à jour');
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};

// Appelé après suppression ou édition réussie:
await updateProduct(productId, data);
reloadProducts();  // Recharge la liste
```

---

### Exemple 3: Voir les détails d'un produit

```javascript
const handleViewDetails = (product) => {
  // Option 1: Ouvrir une modal
  setSelectedProduct(product);
  setModalMode('view');
  setIsModalOpen(true);
  
  // Option 2: Recharger les détails frais du serveur
  /*
  try {
    const freshData = await getProductById(product.id);
    setSelectedProduct(freshData);
  } catch (err) {
    setError(err.message);
  }
  */
};

// Dans la modal (mode = 'view'):
// Afficher les données en lecture seule
```

---

### Exemple 4: Éditer un produit (sans image)

```javascript
const handleEditAndSave = async (productId, updatedData) => {
  try {
    setIsLoading(true);
    
    // Validation
    if (!updatedData.productName || updatedData.price <= 0) {
      throw new Error('Données invalides');
    }
    
    // Appel API
    const result = await updateProduct(productId, {
      productName: updatedData.productName,
      price: updatedData.price,
      description: updatedData.description,
      stock: updatedData.stock,
      category: updatedData.category,
      // Pas d'image - garder l'ancien
    });
    
    setSuccess('✅ Produit modifié!');
    reloadProducts();
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};
```

---

### Exemple 5: Éditer avec nouvelle image

```javascript
const handleEditWithImage = async (productId, formData) => {
  try {
    setIsLoading(true);
    
    // Vérifier que le fichier est une image
    if (formData.image && !formData.image.type.startsWith('image/')) {
      throw new Error('Le fichier doit être une image');
    }
    
    // Appel API (multipart/form-data automatiquement)
    await updateProduct(productId, {
      productName: formData.productName,
      price: formData.price,
      description: formData.description,
      stock: formData.stock,
      category: formData.category,
      image: formData.image  // Nouveau fichier
    });
    
    setSuccess('✅ Produit et image mis à jour!');
    reloadProducts();
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};
```

---

### Exemple 6: Supprimer un produit avec confirmation

```javascript
const handleDeleteWithConfirmation = async (product) => {
  // Afficher dialog de confirmation
  const confirmed = window.confirm(
    `Êtes-vous sûr de vouloir supprimer "${product.productName}"?`
  );
  
  if (!confirmed) return;  // L'utilisateur a annulé
  
  try {
    setIsDeleting(true);
    
    // Appel API
    await deleteProduct(product.id);
    
    // Succès
    setSuccess(`✅ "${product.productName}" supprimé!`);
    
    // Recharger la liste
    reloadProducts();
  } catch (err) {
    setError(`Erreur: ${err.message}`);
  } finally {
    setIsDeleting(false);
  }
};
```

---

## Exemples de UI/UX

### Exemple 1: Afficher un loader pendant le chargement

```javascript
{isLoading && (
  <div className="flex justify-center items-center py-12">
    <svg className="animate-spin h-10 w-10 text-green-600" ... />
    <p className="ml-3">Chargement...</p>
  </div>
)}

{!isLoading && filteredProducts.length === 0 && (
  <p className="text-center text-gray-600">Aucun produit trouvé</p>
)}

{!isLoading && filteredProducts.length > 0 && (
  // Afficher les produits
)}
```

---

### Exemple 2: Message de succès auto-disparition

```javascript
const handleAction = async () => {
  try {
    // ... faire l'action
    setSuccess('✅ Succès!');
    
    // Auto-disparition après 3 secondes
    setTimeout(() => setSuccess(''), 3000);
  } catch (err) {
    setError(err.message);
  }
};

// Dans le JSX:
{success && (
  <div className="p-4 bg-green-100 border border-green-400 rounded">
    {success}
  </div>
)}
```

---

### Exemple 3: Badge de stock coloré

```javascript
const getStockBadge = (stock) => {
  if (stock === 0) {
    return <span className="bg-red-100 text-red-800">Rupture</span>;
  } else if (stock < 10) {
    return <span className="bg-yellow-100 text-yellow-800">Faible ({stock})</span>;
  } else {
    return <span className="bg-green-100 text-green-800">En stock</span>;
  }
};

// Utilisation:
<td>{getStockBadge(product.stock)}</td>
```

---

### Exemple 4: Affichage du prix formaté

```javascript
const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
};

// Utilisation:
<span className="text-green-600 font-bold">
  {formatPrice(product.price)}
</span>

// Résultat: "1 299,99 €"
```

---

### Exemple 5: Toggle grille/tableau

```javascript
const handleViewModeChange = (mode) => {
  setViewMode(mode);
  // Optionnel: Sauvegarder la préférence
  localStorage.setItem('productViewMode', mode);
};

// Restaurer la préférence au chargement:
useEffect(() => {
  const saved = localStorage.getItem('productViewMode');
  if (saved) setViewMode(saved);
}, []);
```

---

## Cas avancés

### Exemple 1: Recherche avec suggestions

```javascript
const [suggestions, setSuggestions] = useState([]);

const handleSearchWithSuggestions = (e) => {
  const query = e.target.value;
  setFilters(prev => ({ ...prev, search: query }));
  
  // Générer des suggestions
  if (query.length > 2) {
    const matches = products.filter(p => 
      p.productName.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5);
    setSuggestions(matches);
  } else {
    setSuggestions([]);
  }
};

// Afficher les suggestions:
{suggestions.length > 0 && (
  <ul className="suggest-list">
    {suggestions.map(p => (
      <li key={p.id} onClick={() => {...}>
        {p.productName}
      </li>
    ))}
  </ul>
)}
```

---

### Exemple 2: Édition en masse

```javascript
const [selectedIds, setSelectedIds] = useState([]);

const toggleSelectProduct = (id) => {
  setSelectedIds(prev => 
    prev.includes(id)
      ? prev.filter(i => i !== id)
      : [...prev, id]
  );
};

const deleteMultiple = async () => {
  try {
    await Promise.all(
      selectedIds.map(id => deleteProduct(id))
    );
    setSuccess(`✅ ${selectedIds.length} produits supprimés!`);
    setSelectedIds([]);
    reloadProducts();
  } catch (err) {
    setError(err.message);
  }
};
```

---

### Exemple 3: Export CSV

```javascript
const handleExportCSV = () => {
  const headers = ['Nom', 'Catégorie', 'Prix', 'Stock'];
  const rows = filteredProducts.map(p => [
    p.productName,
    p.category,
    p.price,
    p.stock
  ]);
  
  const csv = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n');
  
  // Télécharger
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'produits.csv';
  a.click();
};
```

---

### Exemple 4: Sauvegarde locale des filtres

```javascript
// Sauvegarder les filtres quand ils changent
useEffect(() => {
  localStorage.setItem('productFilters', JSON.stringify(filters));
}, [filters]);

// Restaurer au chargement
useEffect(() => {
  const saved = localStorage.getItem('productFilters');
  if (saved) {
    try {
      const restored = JSON.parse(saved);
      setFilters(restored);
    } catch (err) {
      console.error('Erreur restauration filtres:', err);
    }
  }
}, []);
```

---

### Exemple 5: Intégration dans une page à onglets

```javascript
const [activeTab, setActiveTab] = useState('products');

return (
  <>
    <div className="tabs">
      <button onClick={() => setActiveTab('products')}>
        Produits
      </button>
      <button onClick={() => setActiveTab('stats')}>
        Statistiques
      </button>
    </div>
    
    {activeTab === 'products' && <ProductsList />}
    {activeTab === 'stats' && <Statistics />}
  </>
);
```

---

## Gestion des erreurs

### Exemple 1: Gestion complète des erreurs

```javascript
const handleActionWithFullErrorHandling = async () => {
  try {
    setIsLoading(true);
    setError('');
    
    // Vérifier la connexion
    if (!navigator.onLine) {
      throw new Error('Pas de connexion internet');
    }
    
    // Vérifier le token
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('Vous devez vous connecter');
    }
    
    // Action
    const result = await someAction();
    
    // Succès
    setSuccess('✅ Opération réussie!');
  } catch (err) {
    // Analyser le type d'erreur
    if (err.message.includes('401')) {
      setError('Session expirée - veuillez vous reconnecter');
      navigate('/login');
    } else if (err.message.includes('500')) {
      setError('Erreur serveur - veuillez réessayer plus tard');
    } else {
      setError(err.message);
    }
    
    console.error('Erreur:', err);
  } finally {
    setIsLoading(false);
  }
};
```

---

### Exemple 2: Retry automatique

```javascript
const retryOperation = async (operation, maxRetries = 3) => {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      console.warn(`Tentative ${i + 1} échouée, retry...`);
      
      if (i < maxRetries - 1) {
        // Attendre avant retry (délai exponentiel)
        await new Promise(resolve => 
          setTimeout(resolve, Math.pow(2, i) * 1000)
        );
      }
    }
  }
  
  throw lastError;
};

// Utilisation:
try {
  await retryOperation(() => getProducts());
} catch (err) {
  setError(err.message);
}
```

---

## Optimisations

### Exemple 1: Debounce la recherche

```javascript
import { useEffect, useState, useRef } from 'react';

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => clearTimeout(handler);
  }, [value, delay]);
  
  return debouncedValue;
};

// Utilisation:
const debouncedSearch = useDebounce(filters.search, 300);

useEffect(() => {
  applyFiltersAndSort();
}, [debouncedSearch, filters.minPrice, filters.maxPrice, ...]);
```

---

### Exemple 2: Pagination simple

```javascript
const ITEMS_PER_PAGE = 10;
const [currentPage, setCurrentPage] = useState(1);

const paginatedProducts = filteredProducts.slice(
  (currentPage - 1) * ITEMS_PER_PAGE,
  currentPage * ITEMS_PER_PAGE
);

const totalPages = Math.ceil(
  filteredProducts.length / ITEMS_PER_PAGE
);

// Afficher les boutons de pagination:
{Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
  <button
    key={page}
    onClick={() => setCurrentPage(page)}
    className={page === currentPage ? 'active' : ''}
  >
    {page}
  </button>
))}
```

---

### Exemple 3: Cacher les colonnes sur mobile

```javascript
const isMobile = window.innerWidth < 768;

return (
  <table>
    <thead>
      <tr>
        <th>Nom</th>
        {!isMobile && <th>Description</th>}
        <th>Prix</th>
        <th>Actions</th>
      </tr>
    </thead>
    ...
  </table>
);
```

---

Generated: 2024
ProductsList Examples v1.0
