import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AddProduct from './pages/AddProduct'
import ProductsList from './pages/ProductsList'
import OrdersAdmin from './pages/OrdersAdmin'
import './index.css'
import './App.css'

/**
 * Composant principal de l'application GreenScore
 * Gère le routing entre les différentes pages
 */
function App() {
  return (
    <Router>
      <Routes>
        {/* Route de connexion - Page login admin */}
        <Route path="/login" element={<Login />} />
        
        {/* Route du dashboard - Page d'accueil après connexion */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Route pour ajouter un produit */}
        <Route path="/add-product" element={<AddProduct />} />
        
        {/* Route pour la liste des produits */}
        <Route path="/products" element={<ProductsList />} />
        
        {/* Route pour la gestion des commandes */}
        <Route path="/orders" element={<OrdersAdmin />} />

        {/* Redirection par défaut vers login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Redirection pour les routes non existantes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  )
}

export default App
