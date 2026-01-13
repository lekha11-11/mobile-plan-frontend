import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';

// Page Imports
import Auth from './pages/Auth';
import BrowsePlans from './pages/BrowsePlans';
import Offers from './pages/Offers'; // ✅ New Offers Page
import Profile from './pages/Profile';
import OrderHistory from './pages/OrderHistory';
import Checkout from './pages/Checkout';
import ComparePlans from './pages/ComparePlans';
import CustomizePlan from './pages/CustomizePlan';
import Cart from './pages/CartPage';

// Component Import (AI Chat)
import AIChat from './components/AIChat';

/**
 * ProtectedRoute Wrapper
 */
const ProtectedRoute = ({ children }) => {
    const isAuthenticated = !!localStorage.getItem('email'); 
    return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router>
            <Navbar />
            
            <div className="container" style={{ paddingTop: '20px' }}>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Auth />} />
                    
                    {/* Protected Routes */}
                    <Route path="/browse" element={<ProtectedRoute><BrowsePlans /></ProtectedRoute>} />
                    <Route path="/offers" element={<ProtectedRoute><Offers /></ProtectedRoute>} /> {/* 🔥 Offers Page */}
                    <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                    <Route path="/ai-chat" element={<ProtectedRoute><AIChat /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/history" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
                    <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                    <Route path="/compare" element={<ProtectedRoute><ComparePlans /></ProtectedRoute>} />
                    <Route path="/customize" element={<ProtectedRoute><CustomizePlan /></ProtectedRoute>} />
                    
                    {/* Redirects */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App; 