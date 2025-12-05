import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from './components/ui/sonner';
import './i18n';

// Pages
import Home from './pages/Home';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import MyProperties from './pages/Dashboard/MyProperties';
import EditProperty from './pages/Dashboard/EditProperty';
import Favorites from './pages/Dashboard/Favorites';
import Messages from './pages/Dashboard/Messages';
import Reviews from './pages/Dashboard/Reviews';
import SavedSearches from './pages/Dashboard/SavedSearches';
import Profile from './pages/Dashboard/Profile';
import Settings from './pages/Dashboard/Settings';
import AddProperty from './pages/Dashboard/AddProperty';
import SearchFields from './pages/Dashboard/Admin/SearchFields';
import AllSavedSearches from './pages/Dashboard/Admin/AllSavedSearches';
import SMSSettings from './pages/Dashboard/Admin/SMSSettings';
import EmailSettings from './pages/Dashboard/Admin/EmailSettings';
import MapSettings from './pages/Dashboard/Admin/MapSettings';
import AllProperties from './pages/Dashboard/Admin/AllProperties';
import AllFavorites from './pages/Dashboard/Admin/AllFavorites';
import AllReviews from './pages/Dashboard/Admin/AllReviews';
import AllUsers from './pages/Dashboard/Admin/AllUsers';
import Agencies from './pages/Agencies';
import Agents from './pages/Agents';
import About from './pages/About';
import Contact from './pages/Contact';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

function AppContent() {
  useEffect(() => {
    // Set initial direction based on language
    const language = localStorage.getItem('i18nextLng') || 'fa';
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, []);

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetail />} />
        <Route path="/agencies" element={<Agencies />} />
        <Route path="/agents" element={<Agents />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="properties" element={<MyProperties />} />
                <Route path="add-property" element={<AddProperty />} />
                <Route path="edit-property/:id" element={<EditProperty />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="messages" element={<Messages />} />
                <Route path="reviews" element={<Reviews />} />
                <Route path="saved-searches" element={<SavedSearches />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
                <Route path="admin/search-fields" element={<SearchFields />} />
                <Route path="admin/saved-searches" element={<AllSavedSearches />} />
                <Route path="admin/sms-settings" element={<SMSSettings />} />
                <Route path="admin/email-settings" element={<EmailSettings />} />
                <Route path="admin/map-settings" element={<MapSettings />} />
                <Route path="admin/properties" element={<AllProperties />} />
                <Route path="admin/favorites" element={<AllFavorites />} />
                <Route path="admin/reviews" element={<AllReviews />} />
                <Route path="admin/users" element={<AllUsers />} />
              </Routes>
            </ProtectedRoute>
          }
        />
      </Routes>
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
