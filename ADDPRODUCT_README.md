# 📦 Documentation - Page "Ajouter Produit" (AddProduct)

## Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Composant AddProduct.jsx](#composant-addproductjsx)
4. [Service productService.js](#service-productservicejs)
5. [Utilisation](#utilisation)
6. [Validation](#validation)
7. [Gestion des Erreurs](#gestion-des-erreurs)
8. [Testing avec Mock API](#testing-avec-mock-api)
9. [API Endpoints](#api-endpoints)
10. [FAQ](#faq)

---

## Vue d'ensemble

La page "Ajouter Produit" permet aux administrateurs GreenScore d'ajouter de nouveaux produits à la plateforme. Elle supporte **deux modes d'upload d'image**:

1. **Mode Fichier**: Upload un fichier image local (multipart/form-data)
2. **Mode Lien**: Utilise un lien URL vers une image (format JSON)

### Caractéristiques principales:
- ✅ Formulaire moderne avec Tailwind CSS
- ✅ Validation des données en temps réel
- ✅ Gestion des états de chargement
- ✅ Messages d'erreur et de succès
- ✅ Aperçu de l'image sélectionnée
- ✅ Authentification JWT (Bearer token)
- ✅ Réinitialisation du formulaire
- ✅ Redirection automatique après succès

---

## Architecture

### Structure des fichiers créés:

```
src/
├── pages/
│   └── AddProduct.jsx          # Composant principal (280 lignes)
├── services/
│   ├── productService.js       # API réelle (120 lignes)
│   ├── productService.mock.js  # API mock pour tests (60 lignes)
│   └── MOCK_USAGE.md           # Guide d'utilisation du mock
└── App.jsx                      # ✅ Route /add-product ajoutée
```

### Diagramme de flux:

```
Utilisateur accède à /add-product
                    ↓
        Affiche formulaire AddProduct
                    ↓
    Utilisateur remplit le formulaire
                    ↓
        Valide les données (validateForm())
                    ↓
    Sélectionne: Fichier OU Lien image
                    ↓
        Clique "Ajouter le produit"
                    ↓
    Appelle productService.addProductWithImage()
            OU productService.addProductWithLink()
                    ↓
            Envoie requête API avec Token JWT
                    ↓
        Backend répond avec succès/erreur
                    ↓
    Affiche message (succès/erreur)
                    ↓
        Réinitialise et redirige vers /dashboard
```

---

## Composant AddProduct.jsx

### Props
Aucune prop requise (composant autonome avec React Router)

### États internes

```javascript
// Champs du formulaire
const [productName, setProductName] = useState('');     // Nom du produit
const [price, setPrice] = useState('');                 // Prix en euros
const [description, setDescription] = useState('');     // Description
const [stock, setStock] = useState('');                 // Quantité
const [category, setCategory] = useState('Électronique'); // Catégorie
const [imageFile, setImageFile] = useState(null);       // Fichier image
const [imageLink, setImageLink] = useState('');         // Lien image URL
const [imageMode, setImageMode] = useState('file');     // 'file' ou 'link'

// États UI
const [error, setError] = useState('');                 // Message d'erreur
const [success, setSuccess] = useState('');             // Message de succès
const [isLoading, setIsLoading] = useState(false);      // État de chargement
const [imagePreview, setImagePreview] = useState(null); // Aperçu image
```

### Fonctions principales

#### `validateForm()`
Valide tous les champs du formulaire avant soumission.

**Règles de validation:**
- `productName`: Non vide
- `price`: Nombre positif (> 0)
- `description`: Non vide
- `stock`: Nombre positif ou zéro (>= 0)
- Mode fichier: Image sélectionnée
- Mode lien: URL non vide

**Retour:** `true` (valide) ou `false` (invalide)

```javascript
// Exemple d'erreur retournée:
"Le prix doit être un nombre positif"
```

#### `handleImageFileChange(e)`
Gère la sélection d'un fichier image.

- Stocke le fichier dans `imageFile`
- Génère un aperçu DataURL avec FileReader
- Réinitialise les erreurs

```javascript
// Accepte uniquement les images: accept="image/*"
```

#### `handleImageLinkChange(e)`
Gère l'entrée du lien image.

- Stocke l'URL dans `imageLink`
- Utilise l'URL directement pour l'aperçu

#### `resetForm()`
Réinitialise tous les champs du formulaire à leurs valeurs par défaut.

```javascript
resetForm(); // Appelée après succès automatiquement
```

#### `handleSubmit(e)`
Gère la soumission du formulaire.

**Flux:**
1. Valide le formulaire
2. Détecte le mode (fichier ou lien)
3. Appelle le service approprié
4. Affiche message de succès
5. Réinitialise le formulaire
6. Redirige vers dashboard après 2 secondes

```javascript
// Erreurs possibles:
"Erreur lors de l'ajout du produit"
"Token d'authentification non trouvé"
```

### JSème rendu

Le composant affiche:

1. **Bouton de retour**: Vers le dashboard
2. **En-tête**: Titre et description
3. **Champs du formulaire**:
   - Nom du produit (texte)
   - Prix (nombre, min 0, step 0.01)
   - Stock (nombre, min 0)
   - Description (textarea)
   - Catégorie (select)
4. **Sélecteur du mode image**: Radio buttons (fichier/lien)
5. **Champ d'image**: Basé sur le mode sélectionné
6. **Aperçu**: Si image sélectionnée
7. **Boutons**: Ajouter + Réinitialiser
8. **Messages**: Erreurs en rouge, succès en vert

### Catégories disponibles

```javascript
[
  'Électronique',
  'Vêtements',
  'Alimentation',
  'Maison',
  'Sports',
  'Livres',
  'Autres',
]
```

---

## Service productService.js

### Fonctions exportées

#### `addProductWithImage(formData)`

Ajoute un produit en uploadant un fichier image.

**Paramètres:**
```javascript
{
  productName: string,   // Ex: "Laptop Pro"
  price: number,         // Ex: 1299.99
  description: string,   // Ex: "Ordinateur haute performance"
  stock: number,         // Ex: 10
  category: string,      // Ex: "Électronique"
  image: File,           // Objet File du formulaire
}
```

**Format de la requête:**
- **Méthode**: POST
- **URL**: `/api/products`
- **Content-Type**: multipart/form-data (automatique)
- **Headers**: `Authorization: Bearer {token}`

**Réponse (succès):**
```javascript
{
  success: true,
  message: "Produit ajouté avec succès",
  product: {
    id: "abc123",
    productName: "Laptop Pro",
    // ... autres champs
  }
}
```

**Erreurs possibles:**
- Token non trouvé
- Erreur réseau
- Réponse non-2xx du serveur

#### `addProductWithLink(productData)`

Ajoute un produit en utilisant un lien image (format JSON).

**Paramètres:**
```javascript
{
  productName: string,   // Ex: "Laptop Pro"
  price: number,         // Ex: 1299.99
  description: string,   // Ex: "Ordinateur haute performance"
  stock: number,         // Ex: 10
  category: string,      // Ex: "Électronique"
  imageLink: string,     // Ex: "https://example.com/image.jpg"
}
```

**Format de la requête:**
- **Méthode**: POST
- **URL**: `/api/products`
- **Content-Type**: application/json
- **Headers**: `Authorization: Bearer {token}`

**Exemple de body:**
```json
{
  "productName": "Laptop Pro",
  "price": 1299.99,
  "description": "Ordinateur haute performance",
  "stock": 10,
  "category": "Électronique",
  "imageLink": "https://example.com/laptop.jpg"
}
```

**Réponse (succès):**
```javascript
{
  success: true,
  message: "Produit ajouté avec succès",
  product: {
    id: "abc123",
    productName: "Laptop Pro",
    // ... autres champs
  }
}
```

#### `getProducts()`

Récupère la liste de tous les produits.

**Paramètres**: Aucun

**Format de la requête:**
- **Méthode**: GET
- **URL**: `/api/products`
- **Headers**: `Authorization: Bearer {token}`

**Réponse (succès):**
```javascript
[
  {
    id: "1",
    productName: "Laptop Pro",
    price: 1299.99,
    description: "...",
    stock: 10,
    category: "Électronique",
  },
  // ... autres produits
]
```

### Fonction helper interne

#### `getAuthToken()`

Récupère le token JWT du localStorage.

```javascript
const token = localStorage.getItem('authToken');
return token; // ou null si non trouvé
```

---

## Utilisation

### 1. Navigation vers la page

**Depuis le Dashboard:**
```javascript
<button onClick={() => navigate('/add-product')}>
  Ajouter Produit
</button>
```

**Via URL directe:**
```
http://localhost:5174/add-product
```

### 2. Remplir le formulaire

**Étape 1**: Entrer les informations de base
- Nom du produit: "Laptop Gaming"
- Prix: 1599.99
- Description: "Ordinateur pour le gaming haute performance"
- Stock: 5
- Catégorie: "Électronique"

**Étape 2**: Sélectionner un mode d'image

Option A - Upload de fichier:
1. Sélectionner le radio "Télécharger un fichier"
2. Clicker sur le champ de fichier
3. Sélectionner une image depuis l'ordinateur
4. L'aperçu s'affiche automatiquement

Option B - Lien URL:
1. Sélectionner le radio "Utiliser un lien"
2. Entrer l'URL complète: `https://example.com/laptop.jpg`
3. L'aperçu s'affiche avec l'image distant

**Étape 3**: Valider et soumettre
1. Vérifier que le bouton "Ajouter le produit" est actif
2. Cliquer sur le bouton
3. Attendre le spinner de chargement
4. Observer le message de succès
5. Être redirigé automatiquement vers /dashboard

### 3. Gestion des erreurs

Si une erreur se produit:
- Un message d'erreur rouge s'affiche
- Le formulaire reste rempli (données conservées)
- Le spinner disparaît
- Vous pouvez corriger et réessayer

---

## Validation

### Règles de validation en détail

| Champ | Règle | Exemple | Erreur |
|-------|-------|---------|--------|
| `productName` | Non vide | "Laptop Pro" | "Le nom du produit est obligatoire" |
| `price` | > 0 | 1299.99 | "Le prix doit être un nombre positif" |
| `price` | Format nombre | 99.99 | Accepte décimales |
| `description` | Non vide | "Détails produit..." | "La description est obligatoire" |
| `stock` | >= 0 | 50 | "Le stock doit être un nombre positif ou zéro" |
| `stock` | Entier | 50 | Accepte entiers uniquement |
| `category` | Liste prédéfinie | "Électronique" | Pas d'erreur (select forcé) |
| `image` (fichier) | Image valide | .jpg, .png | "Veuillez sélectionner une image" |
| `imageLink` | URL valide | "https://..." | "Veuillez entrer un lien d'image" |

### Bouton "Ajouter le produit" - État actif/désactif

Le bouton est **ACTIF** (cliquable) si:
- Mode fichier: `productName && price > 0 && description && stock >= 0 && imageFile && !isLoading`
- Mode lien: `productName && price > 0 && description && stock >= 0 && imageLink && !isLoading`

Le bouton est **DÉSACTIF** (grisé) si:
- L'un des champs obligatoires est vide
- `isLoading` est true (requête en cours)

---

## Gestion des Erreurs

### Types d'erreurs affichées

#### Erreur de validation
```
⚠️ Le prix doit être un nombre positif
```

#### Erreur d'authentification
```
⚠️ Token d'authentification non trouvé. Veuillez vous connecter.
```

#### Erreur réseau/serveur
```
⚠️ Erreur lors de l'ajout du produit
```

#### Erreur de fichier
```
⚠️ Le fichier sélectionné n'est pas une image valide
```

### Affichage des erreurs

- Messages affichés en **rouge** avec fond rouge clair
- Badge d'avertissement: ⚠️
- Permanents jusqu'à ce que l'utilisateur corrige et réessaye
- Disparaissent après modification d'un champ

### Gestion des erreurs dans le code

```javascript
try {
  const response = await addProductWithImage(formData);
  setSuccess('✅ Produit ajouté avec succès!');
  resetForm();
  setTimeout(() => navigate('/dashboard'), 2000);
} catch (err) {
  setError(err.message); // Affiche le message d'erreur
  console.error('Erreur:', err); // Log pour debug
} finally {
  setIsLoading(false);
}
```

---

## Testing avec Mock API

### Pourquoi utiliser l'API Mock?

- ✅ Tester le formulaire sans backend réel
- ✅ Développement indépendant
- ✅ Reproduire les délais réseau
- ✅ Pas d'effet de bord sur les données

### Comment activer la Mock API

**Option 1: Modification temporaire (rapide)**

Dans `AddProduct.jsx`, modifiez la ligne d'import:

```javascript
// ❌ À la place de:
import { addProductWithImage, addProductWithLink } from '../services/productService';

// ✅ Utilisez:
import { addProductWithImage, addProductWithLink } from '../services/productService.mock';
```

**Option 2: Utiliser le fichier MOCK_USAGE.md**

Consultez `src/services/MOCK_USAGE.md` pour les instructions.

### Fonctionnalités de la Mock API

#### `addProductWithImage(formData)`
- Simule un délai réseau aléatoire (1-2 secondes)
- Retourne un succès avec ID généré aléatoirement
- Génère des données fictives de produit

**Exemple en temps réel:**
```javascript
// Appel
const response = await addProductWithImage({
  productName: 'Laptop Pro',
  price: 1299.99,
  description: 'Ordinateur haut de gamme',
  stock: 10,
  category: 'Électronique',
  image: <File object>
});

// Réponse après ~1-2 secondes:
{
  success: true,
  message: 'Produit ajouté avec succès',
  product: {
    id: 'a1b2c3d4e5f',
    productName: 'Laptop Pro',
    price: 1299.99,
    description: 'Ordinateur haut de gamme',
    stock: 10,
    category: 'Électronique',
    image: 'mock-image.jpg',
    uploadDate: '2024-01-15T10:30:00.000Z'
  }
}
```

#### `addProductWithLink(productData)`
- Simule un délai réseau aléatoire (1-2 secondes)
- Retourne un succès avec ID généré
- Conserve le lien image fourni

#### `getProducts()`
- Retourne une liste simulée de 2 produits
- Simule un délai réseau (~500ms)
- Très utile pour les tests d'intégration

### Revenir à l'API réelle

Changez simplement l'import pour pointer vers `productService.js`:

```javascript
import { addProductWithImage, addProductWithLink } from '../services/productService';
```

---

## API Endpoints

### Endpoint POST /api/products (Fichier image)

**Requête:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <TOKEN>" \
  -F "productName=Laptop Pro" \
  -F "price=1299.99" \
  -F "description=Ordinateur haut de gamme" \
  -F "stock=10" \
  -F "category=Électronique" \
  -F "image=@/path/to/image.jpg"
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "message": "Produit ajouté avec succès",
  "product": {
    "id": "abc123",
    "productName": "Laptop Pro",
    "price": 1299.99,
    "description": "Ordinateur haut de gamme",
    "stock": 10,
    "category": "Électronique",
    "image": "uploads/products/abc123.jpg",
    "uploadDate": "2024-01-15T10:30:00.000Z"
  }
}
```

### Endpoint POST /api/products (Lien image)

**Requête:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "productName": "Laptop Pro",
    "price": 1299.99,
    "description": "Ordinateur haut de gamme",
    "stock": 10,
    "category": "Électronique",
    "imageLink": "https://example.com/laptop.jpg"
  }'
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "message": "Produit ajouté avec succès",
  "product": {
    "id": "abc123",
    "productName": "Laptop Pro",
    "price": 1299.99,
    "description": "Ordinateur haut de gamme",
    "stock": 10,
    "category": "Électronique",
    "imageLink": "https://example.com/laptop.jpg",
    "uploadDate": "2024-01-15T10:30:00.000Z"
  }
}
```

### Erreurs possibles

**401 Unauthorized**
```json
{
  "error": "Token invalide ou expiré",
  "message": "Veuillez vous reconnecter"
}
```

**400 Bad Request**
```json
{
  "error": "Données invalides",
  "message": "Le prix doit être un nombre positif"
}
```

**500 Internal Server Error**
```json
{
  "error": "Erreur serveur",
  "message": "Impossible d'ajouter le produit"
}
```

---

## FAQ

### Q1: Quelle est la différence entre le mode fichier et le mode lien?

**Mode Fichier:**
- Upload un fichier image depuis l'ordinateur
- Stocké sur le serveur (multipart/form-data)
- Plus de contrôle sur l'image
- Peut supporter plusieurs formats

**Mode Lien:**
- Utilise une URL existante (image hébergée ailleurs)
- Pas de stockage serveur
- Plus léger
- Plus rapide

### Q2: Comment obtenir un aperçu de l'image?

L'aperçu s'affiche automatiquement:
- **Mode fichier**: Après sélection du fichier (FileReader)
- **Mode lien**: Après saisie de l'URL

L'aperçu apparaît sous le formulaire avec dimensions 192x192px.

### Q3: Les données du formulaire sont-elles sauvegardées si je quitte?

Non, les données ne sont pas persistées. Si vous quittez la page:
- Les champs sont réinitialisés
- Vous devrez ressaisir les informations

💡 Conseil: Pour une meilleure UX, vous pourriez implémenter une sauvegarde locale (localStorage).

### Q4: Combien de temps prend l'upload?

Le temps dépend:
- Grille de la connexion
- Taille du fichier image
- Charge du serveur

Généralement: 1-5 secondes

### Q5: Puis-je ajouter plusieurs produits?

Oui! Après succès:
1. Vous êtes redirigé vers /dashboard
2. Cliquez le bouton "Ajouter Produit" pour recommencer
3. Remplissez le nouveau formulaire

### Q6: Peut-on modifier un produit après l'avoir ajouté?

Actuellement non, la page addProductn'inclut que la création. Pour les modifications, il faudrait créer une page `EditProduct.jsx` supplémentaire.

### Q7: Comment tester sans backend?

Utilisez l'API Mock! Voir section [Testing avec Mock API](#testing-avec-mock-api).

### Q8: Que faire si le bouton "Ajouter le produit" est grisé?

Vérifiez:
- ✅ Nom du produit non vide
- ✅ Prix > 0
- ✅ Description non vide
- ✅ Stock >= 0
- ✅ Image sélectionnée (fichier OU lien)
- ✅ Pas de chargement en cours

### Q9: Comment récupérer la liste des produits ajoutés?

Utilisez la fonction `getProducts()`:

```javascript
import { getProducts } from '../services/productService';

const products = await getProducts();
console.log(products);
```

### Q10: Le token JWT est-il automatiquement ajouté?

Oui! Le service `productService.js` appelle `getAuthToken()` automatiquement et ajoute le header:
```
Authorization: Bearer <TOKEN>
```

Vous n'avez rien à faire manuellement.

---

## Intégration avec votre backend

### Checklist pour connecter votre backend:

1. ✅ Assurez-vous que le token JWT est sauvegardé dans localStorage comme 'authToken'
2. ✅ Endpoint POST /api/products accepte multipart/form-data (fichier)
3. ✅ Endpoint POST /api/products accepte application/json (lien)
4. ✅ Incluez l'Authorization header dans les réponses
5. ✅ Retournez les champs: success, message, product
6. ✅ Validez les données côté serveur
7. ✅ Testez avec l'API Mock d'abord
8. ✅ Mettez à jour VITE_API_URL dans .env.local si différent

### Exemple d'intégration backend (Node.js/Express):

```javascript
// server.js
const express = require('express');
const multer = require('multer');
const app = express();

// Middleware
app.use(express.json());
const upload = multer({ dest: 'uploads/' });

// Endpoint multipart (fichier)
app.post('/api/products', verifyToken, upload.single('image'), (req, res) => {
  const { productName, price, description, stock, category } = req.body;
  const imagePath = req.file.path;
  
  // Validations, sauvegarde BD, etc.
  
  res.json({
    success: true,
    message: 'Produit ajouté',
    product: {
      id: '123',
      productName,
      price,
      // ...autres champs
    }
  });
});

// Token verification
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token manquant' });
  // Vérifier token...
  next();
}
```

---

Generated 2024 - GreenScore AddProduct Documentation v1.0
