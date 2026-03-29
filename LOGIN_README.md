# 🌿 GreenScore - Page Login Admin

## 📋 Description

Page de connexion admin complète pour l'application GreenScore construite avec React + Vite + Tailwind CSS.

## ✨ Fonctionnalités

✅ **Authentification complète**
- Formulaire de connexion avec email et mot de passe
- Validation des champs (non-vides)
- Gestion des erreurs avec messages clairs
- État de chargement avec spinner animé

✅ **Sécurité**
- Token JWT sauvegardé dans localStorage
- Infos utilisateur stockées localement
- Redirection après connexion réussie
- Protection des pages (redirection si non connecté)

✅ **Design moderne**
- Responsive et mobile-friendly
- Gradient élégant (vert et bleu)
- Carte centrée avec ombre
- Animations fluides

✅ **UX optimisée**
- Bouton désactivé si champs vides
- Message d'erreur affiché dynamiquement
- Effacement automatique des erreurs
- Spinner lors du chargement

## 📁 Structure du projet

```
src/
├── App.jsx                    # Routing principal avec React Router
├── pages/
│   ├── Login.jsx             # Composant de connexion
│   └── Dashboard.jsx         # Dashboard après connexion
├── services/
│   └── authService.js        # Service API pour l'authentification
└── App.css                   # Styles CSS
```

## 🚀 Installation

### 1. Cloner ou télécharger le projet

```bash
cd GreenScore
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'API

Crée un fichier `.env.local` à la racine du projet :

```env
VITE_API_URL=http://localhost:3000
```

Ou utilise l'exemple fourni :
```bash
cp .env.example .env.local
```

### 4. Démarrer le serveur de développement

```bash
npm run dev
```

L'application sera disponible sur `http://localhost:5173`

## 🔐 API integración

### Endpoint de connexion

```http
POST /api/users/login
Content-Type: application/json

Body:
{
  "identifier": "email@example.com",
  "password": "motdepasse123"
}

Response (200 OK):
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "identifier": "email@example.com",
    "points": 0
  }
}
```

### Codes d'erreur

- `400` - Identifiant ou mot de passe invalide
- `401` - Non autorisé
- `500` - Erreur serveur

## 💻 Utilisation

### 1. Accéder à la page de connexion

```
http://localhost:5173/login
```

### 2. Saisir les identifiants

- **Email**: Ton email utilisateur
- **Mot de passe**: Ton mot de passe

### 3. Cliquer sur "Se connecter"

Si les identifiants sont corrects, tu seras redirigé vers `/dashboard`

### 4. Dashboard

Une fois connecté, tu accéderas au dashboard qui affiche:
- Ton nom
- Ton email
- Tes points
- Ton ID utilisateur
- Bouton de déconnexion

## 📦 Fichiers créés/modifiés

### Nouveaux fichiers
- `src/pages/Login.jsx` - Composant Login
- `src/pages/Dashboard.jsx` - Composant Dashboard
- `src/services/authService.js` - Service API
- `tailwind.config.js` - Configuration Tailwind
- `postcss.config.js` - Configuration PostCSS
- `.env.local` - Variables d'environnement (dev)
- `.env.example` - Template des variables

### Fichiers modifiés
- `src/App.jsx` - Ajout des routes
- `src/index.css` - Ajout des directives Tailwind
- `package.json` - Nouvelles dépendances installées

## 🎨 Personnalisation

### Changer les couleurs

Modifie les classes Tailwind dans [src/pages/Login.jsx](src/pages/Login.jsx):

```jsx
// Changer la couleur primaire
bg-green-600 → bg-blue-600
focus:ring-green-500 → focus:ring-blue-500
```

### Changer l'URL de l'API

Modifie `.env.local`:

```env
VITE_API_URL=https://api.example.com
```

### Ajouter des validations

Dans [src/pages/Login.jsx](src/pages/Login.jsx), améliore la fonction `validateForm()`:

```jsx
const validateForm = () => {
  // Validation email
  if (!identifier.includes('@')) {
    setError('Email invalide');
    return false;
  }
  // Validation mot de passe (minimum 8 caractères)
  if (password.length < 8) {
    setError('Mot de passe trop court');
    return false;
  }
  return true;
};
```

## 🔧 Services API

### authService.js

**Fonctions disponibles:**

```javascript
import { loginUser, getToken, getUserInfo, logout } from './services/authService'

// Connexion utilisateur
const response = await loginUser('email@example.com', 'password')

// Récupérer le token
const token = getToken()

// Récupérer les infos utilisateur
const user = getUserInfo()

// Déconnecter
logout()
```

## 🚨 Dépannage

### "Erreur lors de la connexion au serveur"

- Vérifie que le backend est démarré sur `http://localhost:3000`
- Vérifie la configuration dans `.env.local`
- Ouvre la console du navigateur (F12) pour voir les erreurs détaillées

### "Token non trouvé après connexion"

- Vérifie que la réponse du serveur contient `token` et `user`
- Vérifie les CORS si le backend est sur un domaine différent

### Le formulaire ne se soumet pas

- Vérifie que les deux champs sont remplis
- Ouvre la console (F12) et vérifie les erreurs

## 📚 Dépendances

- **React** ^19.2.4 - Framework UI
- **React Router DOM** ^6.x - Gestion des routes
- **Tailwind CSS** - Framework CSS
- **Vite** - Build tool

## 📝 Commentaires du code

Chaque fonction et bloc important est commenté pour faciliter la compréhension et la maintenance du code.

## 🎯 Prochaines étapes

- [ ] Ajouter la validation email avec regex
- [ ] Implémenter "Mot de passe oublié"
- [ ] Ajouter l'authentification à deux facteurs (2FA)
- [ ] Créer une page d'inscription pour les admins
- [ ] Ajouter les logs d'audit
- [ ] Implémenter le dark mode

## 📄 Licence

© 2024 GreenScore. Tous droits réservés.
