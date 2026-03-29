#!/usr/bin/env node

/**
 * 🔒 SÉCURITÉ - Bonnes pratiques pour le Login
 */

// ============================================================================
// 1️⃣ CHIFFREMENT DES MOTS DE PASSE
// ============================================================================

/*
NEVER stocke les passwords en plain text!

✅ Utilise: bcrypt, argon2, scrypt

Exemple avec Node.js + bcrypt:

import bcrypt from 'bcrypt';

// À la création du compte
const hashedPassword = await bcrypt.hash(password, 10);

// À la connexion
const isPasswordValid = await bcrypt.compare(password, hashedPassword);
*/


// ============================================================================
// 2️⃣ JWT - JSON Web Tokens
// ============================================================================

/*
✅ Structure JWT:
   - Header: Métadonnées (algo, type)
   - Payload: Données (user id, email, role)
   - Signature: Vérification d'intégrité

❌ Ne mets PAS:
   - Passwords
   - Données sensibles
   - Informations financières

✅ Configure:
   - Secret fort (min 32 caractères)
   - Expiration (24h max)
   - Refresh tokens pour renouvellement
*/


// ============================================================================
// 3️⃣ CORS - Cross-Origin Resource Sharing
// ============================================================================

/*
Configure CORS correctement:

Express.js:
app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST'],
  credentials: true,
  optionsSuccessStatus: 200,
}));

FastAPI (Python):
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL")],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

❌ Ne fais PAS: allow_origins=["*"] (trop permissif)
*/


// ============================================================================
// 4️⃣ RATE LIMITING
// ============================================================================

/*
Limite les tentatives de connexion:

Express.js (express-rate-limit):
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives
  message: 'Trop de tentatives, réessayez après 15 min',
});

app.post('/api/users/login', loginLimiter, (req, res) => {
  // ...
});

FastAPI (slowapi):
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.post("/api/users/login")
@limiter.limit("5/15minutes")
async def login(request: Request, credentials: LoginRequest):
    # ...
*/


// ============================================================================
// 5️⃣ HTTPS & SSL/TLS
// ============================================================================

/*
✅ Production: TOUJOURS HTTPS
✅ Obtiens un certificat SSL gratuit: Let's Encrypt
✅ Force HTTPS avec headers:

  Strict-Transport-Security: max-age=31536000; includeSubDomains
*/


// ============================================================================
// 6️⃣ VALIDATION & SANITIZATION
// ============================================================================

/*
Valide TOUJOURS les inputs:

// Email
const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Min length
if (password.length < 8) throw new Error('Password too short');

// SQL Injection prevention: Utilise les parameterized queries
// ❌ Mauvais:
SELECT * FROM users WHERE email = '${email}'

// ✅ Bon:
SELECT * FROM users WHERE email = ?
// Puis passe les paramètres séparément
*/


// ============================================================================
// 7️⃣ HEADERS DE SÉCURITÉ
// ============================================================================

/*
Configure les security headers:

// Express.js
app.use((req, res, next) => {
  // Empêche les attaques XSS
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Content Security Policy
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  
  next();
});
*/


// ============================================================================
// 8️⃣ LOGGING & MONITORING
// ============================================================================

/*
Loggue les tentatives de connexion:

app.post('/api/users/login', (req, res) => {
  try {
    // Connexion réussie
    logger.info(`User ${identifier} logged in successfully`);
    res.json({ message: 'Login successful', token, user });
  } catch (error) {
    // Tentative échouée
    logger.warn(`Failed login attempt for ${identifier}`);
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

Outils:
- Morgan (Express)
- Winston (Node.js)
- Datadog
- New Relic
- Sentry (error tracking)
*/


// ============================================================================
// 9️⃣ 2FA - Two-Factor Authentication
// ============================================================================

/*
Pour plus de sécurité, ajoute 2FA:

Exemple: TOTP (Time-based One-Time Password)

import speakeasy from 'speakeasy';

// 1. Générer le secret
const secret = speakeasy.generateSecret({
  name: 'GreenScore',
  issuer: 'GreenScore',
});

// 2. Utilisateur scanne le QR code
// 3. Utilisateur entre le code TOTP
// 4. Vérifier le code
const isValid = speakeasy.totp.verify({
  secret: user.totp_secret,
  encoding: 'base32',
  token: userProvidedCode,
});
*/


// ============================================================================
// 🔟 STOCKAGE DU TOKEN - localStorage vs Cookies
// ============================================================================

/*
localStorage:
✅ Simple pour le frontend
❌ Vulnérable aux XSS attacks

HttpOnly Cookies:
✅ Protégé contre XSS
✅ Envoyé automatiquement
❌ Plus complexe à configurer

Recommandation:
Utilise HttpOnly Cookies en production:

res.cookie('authToken', token, {
  httpOnly: true,
  secure: true, // HTTPS only
  sameSite: 'strict',
  maxAge: 24 * 60 * 60 * 1000, // 24 heures
});
*/


// ============================================================================
// 1️⃣1️⃣ REFRESH TOKENS
// ============================================================================

/*
Utilise Access Tokens + Refresh Tokens:

// Access Token (courte durée - 15 min)
const accessToken = jwt.sign(payload, secret, { expiresIn: '15m' });

// Refresh Token (longue durée - 7 jours)
const refreshToken = jwt.sign(payload, secret, { expiresIn: '7d' });

// Endpoint pour renouveler
POST /api/users/refresh-token
  Headers: Authorization: Bearer refreshToken
  Response: { accessToken }

// Frontend
if (accessToken expires) {
  // Utilise refreshToken pour en obtenir un nouveau
  POST /api/users/refresh-token
}
*/


// ============================================================================
// 1️⃣2️⃣ CHECKLIST DE SÉCURITÉ
// ============================================================================

/*
Avant production:

✅ Passwords hasés (bcrypt/argon2)
✅ JWT Secret configuré (min 32 chars)
✅ HTTPS/SSL activé
✅ CORS restreint (pas allow_origins=["*"])
✅ Rate limiting activé
✅ Input validation
✅ SQL injection prevention
✅ XSS protection (Content-Security-Policy)
✅ CSRF tokens
✅ Logging & monitoring
✅ Error handling (ne révèle pas les détails)
✅ Secrets en variables d'environnement
✅ Secrets jamais en git (.gitignore)
✅ Audit logs de connexion
✅ Tester avec outils de sécurité (OWASP)
✅ Scan de vulnérabilités (npm audit)
*/


// ============================================================================
// 1️⃣3️⃣ RESSOURCES
// ============================================================================

/*
Sécurité:
- OWASP: https://owasp.org/
- PortSwigger: https://portswigger.net/
- SonarQube: https://www.sonarqube.org/
- npm audit: npm audit

Certification SSL:
- Let's Encrypt: https://letsencrypt.org/
- Certbot: https://certbot.eff.org/

Librairies sécurité:
- bcrypt: Password hashing
- jsonwebtoken: JWT
- express-rate-limit: Rate limiting
- express-validator: Validation
- helmet: Security headers
- cors: CORS configuration
*/


// ============================================================================
// RÉSUMÉ 📋
// ============================================================================

/*
🔒 Les 3 points clés pour sécuriser le login:

1️⃣ HACHAGE: Hash les passwords avec bcrypt/argon2
   - Ne stocke JAMAIS le password en plaintext

2️⃣ TOKENS: Utilise JWT avec expiration courte
   - Access Token: 15-30 min
   - Refresh Token: 7 jours

3️⃣ RATE LIMITING: Limite les tentatives
   - Max 5 tentatives per 15 minutes
   - Block après trop de tentatives

+

4️⃣ HTTPS: Toujours en production
   - Certificat SSL/TLS
   - Headers de sécurité

5️⃣ LOGGING: Log les tentatives échouées
   - Détecte les attaques
   - Aide au debug

Voilà! 🎯
*/
