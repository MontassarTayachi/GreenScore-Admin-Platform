# 📦 Gestion des Commandes - Documentation

## 🎯 Vue d'ensemble

La page **OrdersAdmin** est une interface complète de gestion des commandes pour les administrateurs du projet GreenScore. Elle permet de:
- ✅ Voir toutes les commandes clients
- 🔍 Filtrer par statut (En attente, Acceptées, Refusées)
- ✏️ Accepter ou refuser une commande
- 📄 Paginer les résultats
- 📊 Visualiser les détails complets de chaque commande

---

## 📁 Fichiers créés

### 1. **`src/services/orderService.js`**
Service API pour les commandes (150+ lignes)

**Fonctions principales:**
- `getOrders(options)` - Récupère les commandes avec filtres et pagination
- `acceptOrder(orderId)` - Accepte une commande
- `rejectOrder(orderId)` - Refuse une commande
- `normalizeOrder(order)` - Normalise un objet commande (gère `_id` → `id`)
- `normalizeOrders(orders)` - Normalise un tableau de commandes

**Caractéristiques:**
- JWT Bearer token automatique dans tous les headers
- Gestion complète des erreurs
- Logs détaillés pour le debugging
- Support des paramètres de requête (status, page, limit)

### 2. **`src/pages/OrdersAdmin.jsx`**
Composant React pour l'interface de gestion (450+ lignes)

**États gérés:**
```javascript
- orders[]              // Commandes actuelles
- filters.status        // Filtre par statut
- currentPage           // Page actuelle
- totalPages            // Total de pages
- limiteParPage         // Commandes par page
- isLoading             // État du chargement
- error                 // Messages d'erreur
- successMessage        // Messages de succès
- confirmAction         // Modal de confirmation
- actioningOrder        // ID de la commande en cours de traitement
```

**Fonctions clés:**
- `loadOrders()` - Charge les commandes via l'API
- `handleFilterChange()` - Gère les filtres
- `handleAcceptClick()` - Initie l'acceptation avec confirmation
- `handleRejectClick()` - Initie le refus avec confirmation
- `handleConfirmAccept()` - Confirme l'acceptation
- `handleConfirmReject()` - Confirme le refus
- `getStatusBadge()` - Badge de couleur selon le statut
- `formatDate()` - Formatte les dates
- `formatPrice()` - Formatte les prix

---

## 🎨 UI/Composants

### En-tête
- Bouton retour au Dashboard
- Titre et nombre total de commandes

### Filtres
- Select pour filtrer par statut (4 options)
- Select pour la limite par page (10, 25, 50)
- Bouton "Réinitialiser les filtres"

### Tableau des commandes
Colonnes:
1. **ID Commande** - 8 premiers caractères de l'ID
2. **Utilisateur** - Nom de l'utilisateur
3. **Produits** - Liste des articles avec quantités
4. **Total** - Prix total en euros (vert)
5. **Points** - Points de fidélité en bleu
6. **Statut** - Badge coloré:
   - ✅ Acceptée = Vert
   - ⏳ En attente = Orange/Jaune
   - ❌ Refusée = Rouge
7. **Date** - Date et heure formatées
8. **Actions** - Boutons accepter/refuser (si en attente)

### Pagination
- Boutons "Précédent" et "Suivant"
- Affichage: "Page X / Y"
- Désactivés quand aux limites (première/dernière page)

### Messages
- **Erreur**: Bandeau rouge avec message
- **Succès**: Bandeau vert (disparaît après 3 secondes)

### Modal de confirmation
Pour chaque action (accepter/refuser):
- Titre approprié
- Numéro de commande
- Boutons "Annuler" et action (vert ou rouge)
- State de chargement avec spinner

---

## 🔌 Intégration API

### Structure de réponse attendue

**GET /api/orders**
```json
{
  "message": "Orders retrieved successfully",
  "total": 42,
  "page": 1,
  "limit": 10,
  "pages": 5,
  "orders": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "user": {
        "name": "Jean Dupont",
        ...
      },
      "userId": "user123",
      "items": [
        {
          "productName": "Laptop Pro",
          "quantity": 1,
          "price": 1299.99
        }
      ],
      "totalPrice": 1299.99,
      "totalPoints": 1300,
      "status": "pending",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    ...
  ]
}
```

**PUT /api/orders/:id/accept**
```json
{
  "message": "Order accepted successfully",
  "order": { ... }
}
```

**PUT /api/orders/:id/reject**
```json
{
  "message": "Order rejected successfully",
  "order": { ... }
}
```

---

## 🔐 Authentification

### Token JWT
Le service injecte automatiquement le token dans le header:
```javascript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

Token récupéré depuis: `localStorage.getItem('authToken')`

### Protection
- ❌ Erreur si pas de token
- Redirection vers `/login` via le Dashboard si non connecté

---

## 🎯 Flux utilisateur

### 1️⃣ Affichage initial
1. Page charge avec spinner
2. API appelée avec filtres par défaut
3. Commandes affichées en tableau
4. Pagination configurée

### 2️⃣ Filtrage
1. Utilisateur change le statut dans le select
2. Page réinitialisée à 1
3. API appelée avec nouveau filtre
4. Tableau rafraîchi

### 3️⃣ Acceptation d'une commande
1. Clic sur bouton ✅ Accepter
2. Modal de confirmation apparaît
3. Clic "Accepter" dans la modal
4. Spinner sur le bouton
5. API appelée (PUT /api/orders/:id/accept)
6. Message succès affiché
7. Tableau rafraîchi
8. Modal fermée

### 4️⃣ Refus d'une commande
(Même flux que l'acceptation avec endpoint reject)

### 5️⃣ Pagination
1. Utilisateur clique "Suivant" ou "Précédent"
2. currentPage mise à jour
3. useEffect déclenché
4. API appelée avec numéro de page
5. Tableau rafraîchi avec nouvelles données

---

## 🔍 Gestion des IDs

### Normalisation `_id` → `id`
L'API MongoDB retourne `_id`, mais le code utilise `id`.

**Solution:** Normalisation automatique:
```javascript
export const normalizeOrder = (order) => {
  if (order.id) return order; // Déjà id
  if (order._id) {
    return { ...order, id: order._id.toString() }; // Convertir _id
  }
  return order;
};
```

---

## 📊 États des commandes

| Statut | Badge | Couleur | Actions possibles |
|--------|-------|---------|------------------|
| pending | ⏳ En attente | Orange | ✅ Accepter, ❌ Refuser |
| accepted | ✅ Acceptée | Vert | Aucune |
| rejected | ❌ Refusée | Rouge | Aucune |

---

## 🎨 Couleurs Tailwind

- **Vert** (`bg-green-600`): Accepter, succès, acceptée
- **Rouge** (`bg-red-600`): Refuser, erreurs, refusée
- **Orange** (`bg-orange-600`): Commandes en attente, filtres
- **Bleu** (`bg-blue-600`): Informations secondaires
- **Gris** (`bg-gray-300`): Actions neutres (réinitialiser)

---

## 🧪 Tests manuels

### Test 1: Affichage initial
```
✅ Page charge sans erreur
✅ Commandes affichées en tableau
✅ Pagination visible si > 10 commandes
✅ Statuts colorés selon état
```

### Test 2: Filtrage par statut
```
✅ Select filtre change les commandes
✅ Pagination reset à page 1
✅ Nombre de résultats correct
```

### Test 3: Acceptation
```
✅ Clic bouton "Accepter" → modal
✅ Modal fermée après acceptation
✅ Status passe de "pending" à "accepted"
✅ Message succès affiché
```

### Test 4: Refus
```
✅ Clic bouton "Refuser" → modal
✅ Modal fermée après refus
✅ Status passe de "pending" à "rejected"
✅ Message succès affiché
```

### Test 5: Pagination
```
✅ Bouton "Suivant" augmente page
✅ Bouton "Précédent" diminue page
✅ Désactivés aux limites
✅ Données mises à jour
```

---

## 📋 Checklist intégration backend

- [ ] Endpoint `GET /api/orders` implémenté
  - [ ] Paramètres: status, page, limit
  - [ ] Pagination fonctionnelle
  - [ ] JWT Bearer support
- [ ] Endpoint `PUT /api/orders/:id/accept` implémenté
  - [ ] Vérifie le statut "pending"
  - [ ] Trouve la commande par `_id` ou `id`
  - [ ] JWT Bearer support
- [ ] Endpoint `PUT /api/orders/:id/reject` implémenté
  - [ ] Vérifie le statut "pending"
  - [ ] Trouve la commande par `_id` ou `id`
  - [ ] JWT Bearer support
- [ ] Structure des commandes valide
  - [ ] `_id` ou `id` présent
  - [ ] `user.name` ou `userId`
  - [ ] `items[]` avec productName et quantity
  - [ ] `totalPrice` et `totalPoints`
  - [ ] `status` (pending, accepted, rejected)
  - [ ] `createdAt` en ISO format

---

## 🚀 Accès à la page

### Route
```
/orders
```

### Navigation
1. Dashboard → Bouton "📬 Gestion des commandes"
2. Dashboard → Navbar button "📦 Gestion des commandes"
3. URL directe: `http://localhost:5175/orders`

---

## 💡 Améliorations futures

- [ ] Export CSV des commandes
- [ ] Recherche par ID/utilisateur
- [ ] Détails complets de la commande en modal
- [ ] Historique des changements de statut
- [ ] Notifications en temps réel
- [ ] Rafraîchissement automatique
- [ ] Masquage des boutons selon les permissions
- [ ] Commentaires admin sur les refus

---

## 🔧 Dépannage

### "Erreur: ID du produit non trouvé"
**Cause**: API retourne `_id` mais le code cherche `id`
**Solution**: Le service normalise automatiquement ✅

### "Aucune commande trouvée"
**Causes possibles**:
1. Pas encore de commandes en base
2. Filtre trop restrictif
3. Token invalide (affichera une erreur)

### "Erreur lors de l'acceptation"
**Causes possibles**:
1. Commande déjà acceptée/refusée
2. ID commande inexistant
3. Erreur backend

---

Generated: 2024
Orders Management Feature v1.0
