# 📊 Documentation - Page "Liste des Produits" (ProductsList)

## Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Composants](#composants)
4. [Fonctionnalités](#fonctionnalités)
5. [Filtrage](#filtrage)
6. [Actions CRUD](#actions-crud)
7. [API Endpoints](#api-endpoints)
8. [Exemples](#exemples)
9. [Troubleshooting](#troubleshooting)
10. [FAQ](#faq)

---

## Vue d'ensemble

La page "Liste des Produits" affiche **tous les produits** de GreenScore avec des fonctionnalités avancées de gestion:

### Caractéristiques principales:
- ✅ **Affichage flexible** - Grille (cards) OU Tableau (rows)
- ✅ **Filtrage dynamique** - Texte, prix, catégorie (combinable)
- ✅ **Tri multi-colonne** - Par nom, prix, stock
- ✅ **CRUD complet** - Voir, éditer, supprimer
- ✅ **Modal élégante** - Détails et édition
- ✅ **Confirmations** - Avant suppression
- ✅ **States - Loading**, erreurs, succès
- ✅ **Authentification JWT** - Bearer token automatique

### Accès
- **URL**: `/products`
- **Bouton**: Dashboard → "📊 Voir les produits"

---

## Architecture

### Structure des fichiers

```
src/
├── pages/
│   ├── ProductsList.jsx          # Composant principal (530 lignes)
│   └── AddProduct.jsx            # Ajout de produits (280 lignes)
├── components/
│   └── ProductModal.jsx          # Modal détails/édition (250 lignes)
├── services/
│   └── productService.js         # Service API CRUD (200 lignes)
└── App.jsx                        # Route /products ajoutée
```

### Flux de données

```
ProductsList (état global)
    ↓
Filtres appliqués (search, price, category)
    ↓
Tri appliqué (name, price, stock)
    ↓
Affichage (grille ou tableau)
    ↓
Actions (voir, éditer, supprimer)
    ↓
Modal / Confirmation
    ↓
API appel
    ↓
Reload produits
```

### Diagramme composants

```
ProductsList
├── Filters (search, prix, catégorie)
├── ViewMode (Grille/Tableau toggle)
├── ProductCard (×N) [Mode Grille]
│   ├── Image
│   ├── Nom
│   ├── Prix
│   ├── Stock
│   └── Actions (Voir, Éditer, Supprimer)
├── ProductTable [Mode Tableau]
│   ├── Rows (×N)
│   └── Actions
├── ProductModal (Détails/Édition)
└── ConfirmDialog (Suppression)
```

---

## Composants

### ProductsList.jsx (530 lignes)

**Role**: Composant principal d'affichage, filtrage et gestion des actions

**Props**: Aucune (composant autonome)

**États clés**:
```javascript
// Données
const [products, setProducts] = useState([]);           // Tous les produits
const [filteredProducts, setFilteredProducts] = useState([]); // Filtrés + triés

// Filtres
const [filters, setFilters] = useState({
  search: '',        // Recherche texte
  minPrice: '',      // Prix minimum
  maxPrice: '',      // Prix maximum
  category: '',      // Catégorie sélectionnée
});

// UI
const [isLoading, setIsLoading] = useState(true);
const [viewMode, setViewMode] = useState('grid');  // 'grid' ou 'table'
const [sortBy, setSortBy] = useState('name');      // 'name', 'price', 'stock'
const [sortOrder, setSortOrder] = useState('asc');

// Modal
const [isModalOpen, setIsModalOpen] = useState(false);
const [modalMode, setModalMode] = useState('view');  // 'view' ou 'edit'

// Suppression
const [deleteConfirm, setDeleteConfirm] = useState(null);
```

**Fonctions principales**:

#### `loadProducts()`
Charge tous les produits depuis l'API
- Affiche un loading spinner
- Gère les erreurs
- Extrait les catégories uniques

#### `applyFiltersAndSort()`
Applique filtres et tri sur les produits locaux
- Filtre par texte (productName + description)
- Filtre par prix (min/max)
- Filtre par catégorie
- Trie par nom/prix/stock (asc/desc)

#### `handleFilterChange(e)`
Gère les changements de filtres
- Met à jour l'état `filters`
- Les filtres s'appliquent en temps réel

#### `resetFilters()`
Réinitialise tous les filtres et le tri

#### `handleViewDetails(product)`
Ouvre la modal en mode "vue"
- Affiche les détails complets

#### `handleEditProduct(product)`
Ouvre la modal en mode "édition"
- Permet de modifier le produit

#### `handleDeleteClick(product)`
Affiche un dialog de confirmation

#### `handleConfirmDelete()`
Appelle l'API pour supprimer
- Affiche un loading
- Recharge les produits après

### ProductModal.jsx (250 lignes)

**Role**: Affiche détails ou formulaire d'édition

**Props**:
```javascript
product      // Objet produit à afficher/éditer
mode         // 'view' (visualisation) ou 'edit' (modification)
onClose      // Callback fermeture modal
onSave       // Callback après sauvegarde
```

**Installation des états du formulaire**:
```javascript
useEffect(() => {
  if (product) {
    setProductName(product.productName);
    setPrice(product.price);
    setDescription(product.description);
    setStock(product.stock);
    setCategory(product.category);
    setImagePreview(product.imageLink || product.image);
  }
}, [product]);
```

**Modes**:

1. **Mode View** (`mode === 'view'`)
   - Affiche les données en lecture seule
   - Image, prix, catégorie, description, date
   - Bouton "Fermer"

2. **Mode Edit** (`mode === 'edit'`)
   - Formulaire modifiable
   - Champs: nom, prix, stock, catégorie, description, image
   - Validations
   - Boutons: "Annuler", "Sauvegarder"

---

## Fonctionnalités

### 1. Filtrage

#### Recherche texte
- Recherche dans **productName** et **description**
- Case-insensitive
- En temps réel

```javascript
if (filters.search) {
  result = result.filter(p => 
    p.productName?.toLowerCase().includes(searchLower) ||
    p.description?.toLowerCase().includes(searchLower)
  );
}
```

#### Filtre prix
- **Min**: Produits avec prix ≥ minPrice
- **Max**: Produits avec prix ≤ maxPrice
- Se combinent (AND)

```javascript
result = result.filter(p => p.price >= minPrice && p.price <= maxPrice);
```

#### Filtre catégorie
- Sélection dropdown
- Valeurs uniques extraites des produits
- Optional (vide = toutes les catégories)

```javascript
result = result.filter(p => p.category === selectedCategory);
```

#### Filtres combinés
Tous les filtres s'appliquent ensemble:
```
search="Laptop" AND minPrice=100 AND maxPrice=1000 AND category="Électronique"
→ Laptop pas cher à moyen gamme en Électronique uniquement
```

### 2. Tri

**Options de tri**:
- **Par nom** (A-Z): Alphabétique
- **Par prix**: Numérique (€)
- **Par stock**: Quantité disponible

**Direction**:
- **Ascending** (▲): Du plus petit au plus grand
- **Descending** (▼): Du plus grand au plus petit

**Exemple**:
```javascript
setSortBy('price');
setSortOrder('asc');
// Affiche les produits du moins cher au plus cher
```

### 3. Mode d'affichage

#### Mode Grille (📊)
- Cards côte à côte
- Responsive (1 col mobile, 2 cols tablet, 3 cols desktop)
- Image prominent
- CTA boutons
- Idéal pour parcourir/explorer

#### Mode Tableau (📋)
- Rows compacts
- Scroll horizontal si nécessaire
- Plusieurs produits visibles
- Actions minimalistes
- Idéal pour gestion/admin

---

## Actions CRUD

### READ (Lire)

#### Charger tous les produits
```javascript
const data = await getProducts();
// Données: Array de produits { id, productName, price, ... }
```

#### Voir détails
```javascript
handleViewDetails(product);
// Ouvre modal en mode "view"
// Affiche toutes les informations
```

### UPDATE (Modifier)

#### Ouvrir formulaire d'édition
```javascript
handleEditProduct(product);
// Ouvre modal en mode "edit"
// Pré-remplit tous les champs
```

#### Sauvegarder les modifications
```javascript
await updateProduct(productId, {
  productName: "...",
  price: 99.99,
  description: "...",
  stock: 50,
  category: "Électronique",
  image: File  // Optionnel si nouvelle image
});
```

**Validation avant save**:
- Nom non-vide
- Prix > 0
- Stock >= 0
- Description non-vide

### DELETE (Supprimer)

#### Demander confirmation
```javascript
handleDeleteClick(product);
// Affiche dialog: "Êtes-vous sûr?"
```

#### Confirmer et supprimer
```javascript
await deleteProduct(productId);
// Supprime le produit
// Recharge la liste
```

---

## Filtrage

### Cas d'usage courants

#### 1. Trouver "Laptop Pro moins de 1500€"
- Recherche: "Laptop Pro"
- Prix max: 1500
- Catégorie: (optionnel)

#### 2. Voir tous les vêtements
- Catégorie: "Vêtements"
- Recherche: (vide)
- Prix: (vide)

#### 3. Articles avec stock faible
- Tri par: Stock (ascending)
- Recherche: (vide)
- Classe CSS affiche le stock rouge si < quantité

#### 4. Produits premium (500€+)
- Prix min: 500
- Recherche: (vide)
- Tri par: Prix (descending)

### API de filtrage (Backend)

**Sans filtres:**
```
GET /api/products
→ Retourne TOUS les produits
```

**Avec filtres:**
```
GET /api/products?search=Laptop&minPrice=100&maxPrice=1000&category=Électronique
→ Retourne seulement produits filtrés

Paramètres:
- search: texte à chercher
- minPrice: prix minimum (€)
- maxPrice: prix maximum (€)
- category: catégorie exacte
```

---

## Intégration API

### Endpoints requis

#### GET /api/products
Retourne la liste des produits (avec filtres optionnels)

**Paramètres Query**:
```
?search=texte          # Recherche texte
&minPrice=100          # Prix minimum
&maxPrice=1000         # Prix maximum
&category=Électronique # Catégorie
```

**Réponse (200 OK)**:
```json
[
  {
    "id": "uuid",
    "productName": "Laptop Pro",
    "price": 1299.99,
    "description": "Description...",
    "stock": 10,
    "category": "Électronique",
    "image": "url-ou-path",
    "imageLink": "url-complète",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  // ... plus de produits
]
```

#### GET /api/products/:id
Retourne un produit spécifique

**Réponse (200 OK)**: Même format qu'above

#### PUT /api/products/:id
Modifie un produit

**Body (multipart/form-data)**:
```
productName: string
price: number
description: string
stock: number
category: string
image: File (optionnel)
```

**Réponse (200 OK)**:
```json
{
  "success": true,
  "message": "Produit modifié",
  "product": { ... }
}
```

#### DELETE /api/products/:id
Supprime un produit

**Réponse (200 OK)**:
```json
{
  "success": true,
  "message": "Produit supprimé"
}
```

---

## Exemples

### Exemple 1: Charger et afficher les produits

```javascript
useEffect(() => {
  const loadData = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    }
  };
  
  loadData();
}, []);
```

### Exemple 2: Filtrer et trier

```javascript
// Appliquer filtres
const filtered = products.filter(p => 
  p.productName.includes("Pro") &&
  p.price >= 100 &&
  p.price <= 1000
);

// Trier par prix
const sorted = filtered.sort((a, b) => a.price - b.price);
```

### Exemple 3: Éditer un produit

```javascript
const handleSave = async () => {
  try {
    await updateProduct(product.id, {
      productName: "Nouveau nom",
      price: 999.99,
      description: "Nouvelle description",
      stock: 50,
      category: "Électronique",
    });
    
    setSuccess("✅ Produit modifié!");
    reloadProducts();
  } catch (err) {
    setError(err.message);
  }
};
```

### Exemple 4: Supprimer avec confirmation

```javascript
const handleDelete = async (productId) => {
  const confirmed = window.confirm("Êtes-vous sûr?");
  
  if (!confirmed) return;
  
  try {
    await deleteProduct(productId);
    setSuccess("✅ Produit supprimé!");
    reloadProducts();
  } catch (err) {
    setError(err.message);
  }
};
```

### Exemple 5: Changer de mode d'affichage

```javascript
// Mode grille
setViewMode('grid');

// Mode tableau
setViewMode('table');

// Dans le render
{viewMode === 'grid' && <Grille />}
{viewMode === 'table' && <Tableau />}
```

---

## Messages & États

### Loadings
- **Chargement initial**: Spinner au centre
- **Suppression**: Spinner dans le bouton

### Messages d'erreur
- **Format**: Bandeau rouge avec ⚠️
- **Exemples**:
  - "Erreur lors de la récupération des produits"
  - "Erreur lors de la mise à jour"
  - "Erreur lors de la suppression"

### Messages de succès
- **Format**: Bandeau vert avec ✅
- **Auto-disparition**: 3 secondes
- **Exemples**:
  - "✅ Produit modifié avec succès"
  - "✅ Produit supprimé avec succès"

### États vides
- **Aucun produit trouvé**: Message + bouton "Réinitialiser filtres"
- **Chargement**: Spinner + texte "Chargement..."

---

## Troubleshooting

### Problème: Les produits ne chargent pas
**Solution**: 
1. Vérifiez le token JWT dans localStorage
2. Vérifiez que l'API /api/products est accessible
3. Regardez la console du navigateur pour les erreurs

### Problème: Les filtres ne fonctionnent pas
**Solution**:
1. Vérifiez que les données ont les champs: productName, description, price, category
2. Vérifiez la console pour les erreurs de filtre

### Problème: L'édition ne sauvegarde pas
**Solution**:
1. Vérifiez la validation du formulaire
2. Vérifiez que le token est valide
3. Regardez si le backend retourne une erreur

### Problème: La suppression échoue
**Solution**:
1. Vérifiez que le productId est correct
2. Vérifiez les permissions de suppression
3. Vérifiez que le produit existe toujours

### Problème: Modal ne s'affiche pas
**Solution**:
1. Vérifiez que ProductModal est importé
2. Vérifiez que isModalOpen = true
3. Vérifiez qu'il n'y a pas d'erreur dans la console

---

## FAQ

### Q: Comment filtrer par plusieurs critères?
**R**: Tous les filtres se combinent automatiquement. Remplissez simplement plusieurs champs:
- Recherche: "Pro"
- Prix min: 100
- Prix max: 1000
- Catégorie: "Électronique"

### Q: Comment utiliser le tri?
**R**: 
1. Sélectionnez le critère (Nom/Prix/Stock)
2. Cliquez le bouton ▲/▼ pour changer l'ordre
3. Les produits se réordonnent automatiquement

### Q: Puis-je changer l'image en éditant?
**R**: Oui! En mode édition, vous pouvez:
- Laisser l'image actuelle (ne pas sélectionner de fichier)
- Charger une nouvelle image (sélectionner un fichier)

### Q: Que se passe-t-il si je supprime un produit?
**R**: 
1. Dialog de confirmation apparaît
2. Si vous confirmez, le produit est supprimé
3. La liste se recharge automatiquement

### Q: Comment exporter/importer des produits?
**R**: Fonctionnalité à venir - pas encore implémentée

### Q: Puis-je paginer les résultats?
**R**: Actuellement non - tous les produits s'affichent. Pagination à venir.

### Q: Comment trier par date d'ajout?
**R**: Option "stock" non disponible actuellement. Tri par: Nom, Prix, Stock

### Q: Puis-je ajouter des colonnes au tableau?
**R**: Oui! Modifiez ProductsList.jsx et ajoutez des `<th>` et `<td>` au tableau

---

## Prochaines améliorations

- [ ] Pagination (10-50 produits par page)
- [ ] Export CSV des produits
- [ ] Import en masse (upload CSV)
- [ ] Bulk actions (supprimer plusieurs)
- [ ] Colonnes personnalisables
- [ ] Favoris/Favoris
- [ ] Avis clients
- [ ] Historique modifications
- [ ] Audit trail (qui a changé quoi/quand)

---

Generated: 2024
GreenScore ProductsList Documentation v1.0
