import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, Shield, User, LogOut, Key, ChevronDown, Check, ExternalLink, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const Navbar = ({ onOpenProfileModal }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, fetchNotifications } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const getBadgeColor = (role) => {
    switch (role) {
      case 'Administrateur':
        return 'bg-purple-500/20 text-purple-400 border border-purple-500/50';
      case 'Analyste Sécurité':
        return 'bg-cyan-500/20 text-cyber-cyan border border-cyber-cyan/50 shadow-glow-cyan';
      default:
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50';
    }
  };

  const getNotifIconColor = (type) => {
    switch (type) {
      case 'Vulnérabilité critique':
        return 'text-cyber-red bg-cyber-red/10 border-cyber-red/30';
      case 'Date limite dépassée':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Affectation':
        return 'text-cyber-cyan bg-cyber-cyan/10 border-cyber-cyan/30';
      case 'Vulnérabilité corrigée':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      default:
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
    }
  };

  return (
    <header className="h-16 bg-soc-card border-b border-soc-border px-6 flex items-center justify-between z-40 relative backdrop-blur-lg shadow-xl">
      {/* Logo et titre */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyber-cyan to-cyber-purple p-0.5 shadow-glow-cyan flex items-center justify-center">
          <div className="w-full h-full bg-soc-dark rounded-[10px] flex items-center justify-center">
            <Shield className="w-5 h-5 text-cyber-cyan animate-pulse-glow" />
          </div>
        </div>
        <div>
          <h1 className="text-base font-extrabold tracking-wider bg-gradient-to-r from-cyber-cyan via-white to-slate-300 bg-clip-text text-transparent">
            SOC DATA PROTECT DEFENSE
          </h1>
          <p className="text-[10px] uppercase font-mono tracking-widest text-cyber-cyan/80 font-bold">
            Centralized Platform
          </p>
        </div>
      </div>

      {/* Actions à droite */}
      <div className="flex items-center gap-4">
        {/* Language Switcher */}
        <div className="flex items-center gap-1 bg-soc-surface border border-soc-border rounded-lg p-1">
          <button
            onClick={() => changeLanguage('fr')}
            className={`px-2 py-1 text-[10px] font-mono font-bold rounded transition-colors ${
              i18n.language === 'fr' || i18n.language?.startsWith('fr')
                ? 'bg-cyber-cyan/20 text-cyber-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            FR
          </button>
          <button
            onClick={() => changeLanguage('en')}
            className={`px-2 py-1 text-[10px] font-mono font-bold rounded transition-colors ${
              i18n.language === 'en' || i18n.language?.startsWith('en')
                ? 'bg-cyber-cyan/20 text-cyber-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        {/* Centre de Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (showUserMenu) setShowUserMenu(false);
            }}
            className="p-2 rounded-lg bg-soc-surface border border-soc-border hover:border-cyber-cyan/40 text-soc-text hover:text-cyber-cyan transition-all relative"
            aria-label="Centre de notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-cyber-red text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-glow-red animate-bounce">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Panneau déroulant des notifications */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-96 max-h-[500px] flex flex-col bg-soc-card border border-soc-border rounded-xl shadow-2xl overflow-hidden z-50 divide-y divide-soc-border"
              >
                <div className="p-4 bg-soc-surface flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-cyber-cyan" />
                    <h3 className="font-semibold text-sm text-white">Alertes & Notifications</h3>
                    <span className="bg-soc-border text-xs px-2 py-0.5 rounded-full text-slate-300 font-mono">
                      {unreadCount} non lues
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={fetchNotifications}
                      className="text-xs text-slate-400 hover:text-cyber-cyan p-1 transition-colors"
                      title="Rafraîchir"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[11px] font-medium text-cyber-cyan hover:underline flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Tout lire
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-y-auto max-h-[380px] divide-y divide-soc-border/50">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-sm">
                      <Shield className="w-8 h-8 mx-auto mb-2 text-slate-600 opacity-50" />
                      Aucune notification active
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        onClick={() => !notif.lue && markAsRead(notif._id)}
                        className={`p-3.5 transition-colors cursor-pointer hover:bg-soc-hover/50 flex gap-3 ${
                          !notif.lue ? 'bg-cyber-cyan/5 border-l-4 border-l-cyber-cyan' : 'opacity-70'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-lg border flex-shrink-0 flex items-center justify-center ${getNotifIconColor(notif.type)}`}>
                          <Shield className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-white truncate pr-2">{notif.titre}</span>
                            <span className="text-[10px] text-slate-500 whitespace-nowrap">
                              {new Date(notif.dateCreation).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{notif.message}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Menu utilisateur */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              if (showNotifications) setShowNotifications(false);
            }}
            className="flex items-center gap-3 p-1.5 px-3 rounded-xl bg-soc-surface border border-soc-border hover:border-slate-600 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 border border-cyber-purple text-cyber-purple flex items-center justify-center font-bold text-sm shadow-inner">
              {user ? user.prenom?.charAt(0) + user.nom?.charAt(0) : 'SOC'}
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-bold text-white leading-tight">
                {user ? `${user.prenom} ${user.nom}` : 'Utilisateur'}
              </p>
              <span className={`inline-block mt-0.5 text-[10px] px-2 py-0 rounded-md font-mono ${getBadgeColor(user?.role)}`}>
                {user?.role || 'Technicien'}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-64 bg-soc-card border border-soc-border rounded-xl shadow-2xl py-2 z-50 divide-y divide-soc-border"
              >
                <div className="px-4 py-3">
                  <p className="text-xs text-slate-400">Connecté en tant que</p>
                  <p className="text-sm font-bold text-white truncate">{user?.email}</p>
                  <p className="text-xs text-cyber-cyan/90 mt-1 font-mono">Dépt : {user?.departement}</p>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenProfileModal();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-200 hover:bg-soc-surface hover:text-cyber-cyan flex items-center gap-2.5 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Mon Profil & Mot de passe
                  </button>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-cyber-red hover:bg-cyber-red/10 flex items-center gap-2.5 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Déconnexion sécurisée
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
