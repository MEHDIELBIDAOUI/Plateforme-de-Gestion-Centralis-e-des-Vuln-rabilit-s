import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('soc_user_data');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  // Vérifier le statut du jeton et rafraîchir le profil à l'ouverture de l'application
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('soc_jwt_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/profile');
        if (res.data.success && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('soc_user_data', JSON.stringify(res.data.user));
        }
      } catch (err) {
        console.warn('Session inactive ou invalide, nettoyage du local storage');
        localStorage.removeItem('soc_jwt_token');
        localStorage.removeItem('soc_user_data');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, motDePasse) => {
    const response = await api.post('/auth/login', { email, motDePasse });
    if (response.data.success) {
      const { token, user: loggedUser } = response.data;
      localStorage.setItem('soc_jwt_token', token);
      localStorage.setItem('soc_user_data', JSON.stringify(loggedUser));
      setUser(loggedUser);
      return loggedUser;
    }
    throw new Error(response.data.message || 'Erreur lors de la connexion');
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignorer erreur serveur en déconnexion
    }
    localStorage.removeItem('soc_jwt_token');
    localStorage.removeItem('soc_user_data');
    setUser(null);
  };

  const updateUserProfileLocal = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem('soc_user_data', JSON.stringify(newUserData));
  };

  // Helpers de vérification des permissions (RBAC)
  const isAdmin = user && user.role === 'Administrateur';
  const isAnalyst = user && (user.role === 'Analyste Sécurité' || user.role === 'Administrateur');
  const isTech = user && user.role === 'Technicien';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUserProfileLocal,
        isAdmin,
        isAnalyst,
        isTech,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
