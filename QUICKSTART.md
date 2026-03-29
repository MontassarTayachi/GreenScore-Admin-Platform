# 🚀 GUIDE DE DÉMARRAGE RAPIDE - GreenScore Login

## ⚡ En 5 minutes, c'est prêt !

### 1️⃣ Installation

```bash
cd GreenScore
npm install
```

### 2️⃣ Configuration

Crée un fichier `.env.local` à la racine:

```env
VITE_API_URL=http://localhost:3000
```

### 3️⃣ Développement

```bash
npm run dev
```

L'app est sur: `http://localhost:5173`

### 4️⃣ Connexion (Tests)

- **Email**: `test@example.com`
- **Mot de passe**: `test123`

> Note: Sans backend configuré, utilise `src/services/authService.mock.js`

---

## 📂 Structure des fichiers créés

```
GreenScore/
├── src/
│   ├── pages/
│   │   ├── Login.jsx          ✨ Composant de connexion
│   │   └── Dashboard.jsx      ✨ Dashboard après login
│   ├── services/
│   │   ├── authService.js     ✨ Service API réel
│   │   └── authService.mock.js 🧪 Pour tester sans backend
│   ├── App.jsx                ✨ Routes (modifié)
│   └── index.css              ✨ Tailwind CSS (modifié)
├── tailwind.config.js         ✨ Configuration Tailwind
├── postcss.config.js          ✨ Configuration PostCSS
├── .env.local                 📝 Variables d'environnement
├── .env.example               📝 Template .env
├── LOGIN_README.md            📚 Documentation complète
├── LOGIN_EXAMPLES.md          💡 Exemples et améliorations
└── API_INTEGRATION_GUIDE.md   🔌 Guide API backend
```

---

## 🎯 Fonctionnalités incluses

| Feature | Status |
|---------|--------|
| Formulaire Login | ✅ |
| Validation champs | ✅ |
| Loading state | ✅ |
| Messages d'erreur | ✅ |
| JWT Storage | ✅ |
| User Info Storage | ✅ |
| Redirection | ✅ |
| Responsive Design | ✅ |
| Tailwind CSS | ✅ |
| React Router | ✅ |
| Dark Mode Support | ✅ |

---

## 🔌 Intégration Backend

### Sans backend (tests):

Utilise le fichier mock:

```javascript
// src/pages/Login.jsx
// Change l'import:
import { loginUser } from '../services/authService.mock'
// au lieu de:
// import { loginUser } from '../services/authService'
```

### Avec backend (production):

1. **Endpoint requis**: `POST /api/users/login`
2. **Body**: `{ identifier: "email", password: "password" }`
3. **Réponse**: `{ message, token, user }`
4. **Configure** `.env.local` avec ton `VITE_API_URL`

Voir [API_INTEGRATION_GUIDE.md](API_INTEGRATION_GUIDE.md) pour les exemples backend.

---

## 🎨 Design personnalisation

### Changer les couleurs

Dans [src/pages/Login.jsx](src/pages/Login.jsx):

```jsx
// Changer le vert par bleu
bg-green-600 → bg-blue-600
focus:ring-green-500 → focus:ring-blue-500
from-green-50 → from-blue-50
```

### Ajouter un logo

```jsx
<div className="text-center mb-8">
  <img src="/logo.png" alt="GreenScore" className="h-16 mb-4" />
  <h1 className="text-3xl font-bold text-gray-800">GreenScore</h1>
</div>
```

---

## 🛠️ Commandes utiles

```bash
# Développement
npm run dev

# Build production
npm run build

# Preview production
npm run preview

# Lint
npm run lint
```

---

## 🐛 Debug

### Voir les tokens dans la console:

```javascript
// Dans le navigateur (F12 > Console)
localStorage.getItem('authToken')
localStorage.getItem('userInfo')
```

### Voir les erreurs API:

```javascript
// Ouvre F12 > Network
// Regarde les requêtes POST /api/users/login
```

### Tester l'API avec cURL:

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "test@example.com",
    "password": "test123"
  }'
```

---

## 📚 Documentation

- [LOGIN_README.md](LOGIN_README.md) - Documentation complète
- [LOGIN_EXAMPLES.md](LOGIN_EXAMPLES.md) - Exemples et améliorations
- [API_INTEGRATION_GUIDE.md](API_INTEGRATION_GUIDE.md) - Guide API backend

---

## ✅ Checklist avant production

- [ ] Backend API prêt et testé
- [ ] `.env.local` configuré avec la bonne URL
- [ ] CORS activé sur le backend
- [ ] JWT Secret configuré
- [ ] Password hasé (bcrypt/argon2)
- [ ] Rate limiting activé
- [ ] Tests de sécurité effectués
- [ ] HTTPS activé en production
- [ ] Monitoring/Logging en place
- [ ] Documentation mise à jour

---

## 🆘 Problèmes courants

| Problème | Solution |
|----------|----------|
| "Cannot find module 'authService'" | Vérifiez le chemin d'import |
| "Erreur 401 Unauthorized" | Vérifiez les identifiants |
| "Erreur CORS" | Vérifiez CORS sur le backend |
| Bouton de connexion ne marche pas | Console (F12) et vérifiez les erreurs |
| Token non sauvegardé | Vérifiez localStorage |

---

## 💝 Bonus - Prochaines étapes

- [ ] Mot de passe oublié
- [ ] Inscription admin
- [ ] 2FA (Two-Factor Authentication)
- [ ] Social login (Google, GitHub)
- [ ] Audit logs
- [ ] Export données utilisateur
- [ ] Email verification

---

## 📞 Support

Besoin d'aide?
- Consulte les guides dans ce dossier
- Ouvre la console du navigateur (F12)
- Teste avec cURL d'abord
- Vérifie les logs du backend

Bon développement! 🚀
