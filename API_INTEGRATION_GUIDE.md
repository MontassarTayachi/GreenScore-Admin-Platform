/**
 * 🔌 GUIDE D'INTÉGRATION - API Backend
 * 
 * Ce guide t'explique comment intégrer ton backend avec le frontend
 */

// ============================================================================
// 1️⃣ CONFIGURATION DE L'API
// ============================================================================

/*
Configuration minimale requise pour que le Login fonctionne:

📌 Backend doit écouter sur:
   - http://localhost:3000 (développement)
   - https://api.example.com (production)

📌 Endpoint requis:
   - POST /api/users/login

📌 Headers requis:
   - Content-Type: application/json

📌 CORS doit être activé pour http://localhost:5173 (Vite dev server)
*/


// ============================================================================
// 2️⃣ EXEMPLE DD'IMPLÉMENTATION - Node.js + Express
// ============================================================================

/*
// backend/server.js

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());

// Secret pour signer les JWT (à mettre en variable d'environnement)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Endpoint de connexion
app.post('/api/users/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // Validation des inputs
    if (!identifier || !password) {
      return res.status(400).json({
        message: 'Email et mot de passe requis',
      });
    }

    // 🔍 Exemple: Vérifier dans la base de données
    // const user = await User.findOne({ email: identifier });
    // if (!user || !await user.comparePassword(password)) {
    //   return res.status(401).json({ message: 'Identifiants invalides' });
    // }

    // Simulation: Accepte admin@example.com / password123
    if (identifier === 'admin@example.com' && password === 'password123') {
      // Créer le JWT
      const token = jwt.sign(
        {
          id: 'user_123',
          email: identifier,
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Réponse réussie
      return res.status(200).json({
        message: 'Login successful',
        token: token,
        user: {
          id: 'user_123',
          name: 'Admin User',
          identifier: identifier,
          points: 0,
        },
      });
    }

    // Identifiants invalides
    res.status(401).json({
      message: 'Email ou mot de passe invalide',
    });

  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
});

// Démarrer le serveur
app.listen(3000, () => {
  console.log('Serveur listening on http://localhost:3000');
});
*/


// ============================================================================
// 3️⃣ EXEMPLE D'IMPLÉMENTATION - Python + FastAPI
// ============================================================================

/*
# backend/main.py

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import jwt
from datetime import datetime, timedelta

app = FastAPI()

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modèles Pydantic
class LoginRequest(BaseModel):
    identifier: str
    password: str

class User(BaseModel):
    id: str
    name: str
    identifier: str
    points: int

class LoginResponse(BaseModel):
    message: str
    token: str
    user: User

# Secret JWT
JWT_SECRET = "your-secret-key"

@app.post("/api/users/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    # Validation
    if not request.identifier or not request.password:
        raise HTTPException(
            status_code=400,
            detail="Email et mot de passe requis"
        )
    
    # Simulation: Vérifier les credentials
    if request.identifier == "admin@example.com" and request.password == "password123":
        # Créer le JWT
        token = jwt.encode(
            {
                "id": "user_123",
                "email": request.identifier,
                "exp": datetime.utcnow() + timedelta(hours=24)
            },
            JWT_SECRET,
            algorithm="HS256"
        )
        
        return LoginResponse(
            message="Login successful",
            token=token,
            user=User(
                id="user_123",
                name="Admin User",
                identifier=request.identifier,
                points=0
            )
        )
    
    # Identifiants invalides
    raise HTTPException(
        status_code=401,
        detail="Email ou mot de passe invalide"
    )

# Démarrer: uvicorn main:app --reload
*/


// ============================================================================
// 4️⃣ EXEMPLE D'IMPLÉMENTATION - PHP + Laravel
// ============================================================================

/*
// backend/routes/api.php

Route::post('/users/login', [AuthController::class, 'login']);

// backend/app/Http/Controllers/AuthController.php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'identifier' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation failed'], 400);
        }

        $credentials = $request->only('identifier', 'password');
        
        if (!$token = auth('api')->attempt($credentials)) {
            return response()->json(['message' => 'Identifiants invalides'], 401);
        }

        $user = auth('api')->user();

        return response()->json([
            'message' => 'Login successful',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'identifier' => $user->email,
                'points' => $user->points,
            ]
        ]);
    }
}
*/


// ============================================================================
// 5️⃣ HEADERS REQUIS POUR L'API
// ============================================================================

/*
Pour inclure le token dans les requêtes ultérieures:

// Dans authService.js ou avec axios

export const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

// Utilisation avec fetch
fetch(`${API_BASE_URL}/api/users/profile`, {
  headers: getAuthHeaders(),
});

// Ou avec axios interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
*/


// ============================================================================
// 6️⃣ CODES D'ERREUR ET GESTION
// ============================================================================

/*
Codes d'erreur standard HTTP:

✅ 200 OK
   - Connexion réussie
   - Réponse: { message, token, user }

❌ 400 Bad Request
   - Email ou mot de passe manquant
   - Données invalides
   - Réponse: { message: "Email et mot de passe requis" }

❌ 401 Unauthorized
   - Identifiants invalides
   - Token expiré
   - Réponse: { message: "Email ou mot de passe invalide" }

❌ 422 Unprocessable Entity
   - Validation échouée
   - Réponse: { errors: { email: [...], password: [...] } }

❌ 429 Too Many Requests
   - Trop de tentatives
   - Réponse: { message: "Trop de tentatives, réessayez dans 15 minutes" }

❌ 500 Internal Server Error
   - Erreur serveur
   - Réponse: { message: "Erreur serveur" }
*/


// ============================================================================
// 7️⃣ VÉRIFICATION DE LA CONNEXION API
// ============================================================================

/*
// À ajouter dans Login.jsx pour vérifier la connexion

const testConnection = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/health`);
    if (response.ok) {
      console.log('✅ API est accessible');
    }
  } catch (error) {
    console.error('❌ Impossible de se connecter à l\'API:', error);
    setError('Impossible de se connecter à l\'API. Vérifiez votre configuration.');
  }
};

useEffect(() => {
  testConnection();
}, []);
*/


// ============================================================================
// 8️⃣ EXEMPLE DE TEST AVEC cURL
// ============================================================================

/*
# Tester le login depuis le terminal

curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "admin@example.com",
    "password": "password123"
  }'

# Réponse attendue:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_123",
    "name": "Admin User",
    "identifier": "admin@example.com",
    "points": 0
  }
}
*/


// ============================================================================
// 9️⃣ CHECKLIST D'INTÉGRATION
// ============================================================================

/*
Avant de déployer en production:

✅ Endpoint POST /api/users/login fonctionnel
✅ CORS configuré correctement
✅ Validation des inputs
✅ JWT généré et signé correctement
✅ Réponse inclut: message, token, user
✅ Champs user inclus: id, name, identifier, points
✅ Gestion des erreurs (401, 400, 500)
✅ Password hasé et sécurisé (bcrypt, argon2)
✅ Rate limiting (limiter le nombre de tentatives)
✅ HTTPS en production
✅ Token expiration défini
✅ Logs d'authentification
✅ Tester avec cURL ou Postman d'abord
✅ Tester avec le frontend réel
*/


// ============================================================================
// 🔟 RESSOURCES ET OUTILS
// ============================================================================

/*
Outils de test API:
- Postman: https://www.postman.com/
- Insomnia: https://insomnia.rest/
- Thunder Client: https://www.thunderclient.com/
- cURL: Built-in in terminal

Documentation:
- JWT: https://jwt.io/
- OAuth 2.0: https://oauth.net/2/
- CORS: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS

Librairies:
- Node.js: jsonwebtoken, express, cors
- Python: PyJWT, fastapi, fastapi-cors
- PHP: tymon/jwt-auth (Laravel)
- Go: golang-jwt
*/
