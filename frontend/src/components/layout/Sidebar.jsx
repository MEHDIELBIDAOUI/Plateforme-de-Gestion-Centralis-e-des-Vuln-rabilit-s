import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Bug,
  Server,
  Users,
  History,
  FileSpreadsheet,
  Search,
  Settings,
  ShieldAlert,
  Terminal,
  Target,
  Globe,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
  const { user, isAdmin, isAnalyst } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    {
      title: t('sidebar.dashboard'),
      path: '/dashboard',
      icon: LayoutDashboard,
      badge: null,
      allowed: true, // Pour tous
    },
    {
      title: t('sidebar.vulnerabilities'),
      path: '/vulnerabilities',
      icon: Bug,
      badge: 'Alertes',
      badgeColor: 'bg-cyber-red text-white shadow-glow-red',
      allowed: true,
    },
    {
      title: t('sidebar.assets'),
      path: '/assets',
      icon: Server,
      allowed: true,
    },
    {
      title: t('sidebar.attackSurface'),
      path: '/attack-surface',
      icon: Globe,
      badge: 'ASM',
      badgeColor: 'bg-cyber-cyan text-soc-dark font-black shadow-glow-cyan',
      allowed: true,
    },
    {
      title: t('sidebar.search'),
      path: '/search',
      icon: Search,
      allowed: true,
    },
    {
      title: t('sidebar.scans'),
      path: '/scans',
      icon: Target,
      allowed: true,
    },
    {
      title: t('sidebar.history'),
      path: '/history',
      icon: History,
      allowed: true,
    },
    {
      title: t('sidebar.reports'),
      path: '/reports',
      icon: FileSpreadsheet,
      allowed: isAnalyst, // Réservé aux Admin & Analystes
    },
    {
      title: t('sidebar.users'),
      path: '/users',
      icon: Users,
      badge: 'Admin',
      badgeColor: 'bg-purple-500 text-white',
      allowed: isAdmin, // Réservé à l'Administrateur (Module 2)
    },
    {
      title: t('sidebar.settings'),
      path: '/settings',
      icon: Settings,
      allowed: true,
    },
  ];

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 ease-in-out relative bg-soc-card/90 border-r border-soc-border flex flex-col justify-between h-[calc(100vh-4rem)] flex-shrink-0 z-30 select-none`}>
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3.5 top-6 bg-soc-surface border border-soc-border rounded-full p-1.5 text-slate-400 hover:text-cyber-cyan hover:border-cyber-cyan transition-colors z-40 shadow-lg"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div className="py-4 px-3 space-y-1 overflow-y-auto flex-grow overflow-x-hidden">
        <div className={`px-3 py-2 text-[11px] font-mono font-extrabold tracking-wider text-slate-400 uppercase transition-opacity duration-200 ${isCollapsed ? 'opacity-0 h-0 p-0 overflow-hidden' : 'opacity-100'}`}>
          {t('sidebar.modules')}
        </div>

        {navItems.filter(item => item.allowed).map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={isCollapsed ? item.title : undefined}
              className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all group ${
                isActive
                  ? 'text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/40 shadow-inner font-bold'
                  : 'text-slate-300 hover:bg-soc-surface hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 flex-shrink-0 ${
                  isActive ? 'text-cyber-cyan animate-pulse' : 'text-slate-400 group-hover:text-cyber-cyan'
                }`} />
                {!isCollapsed && <span className="whitespace-nowrap">{item.title}</span>}
              </div>

              {!isCollapsed && item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold uppercase ${item.badgeColor || 'bg-slate-700 text-slate-300'}`}>
                  {item.badge}
                </span>
              )}

              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-cyber-cyan rounded-r-full shadow-glow-cyan"
                />
              )}
            </NavLink>
          );
        })}
      </div>



      {/* Box d'information statut sécurité / Terminal */}
      {!isCollapsed ? (
        <div className="p-4 mx-3 mb-4 rounded-xl bg-soc-surface border border-soc-border/80 shadow-lg relative overflow-hidden group flex-shrink-0">
          <div className="absolute top-0 right-0 -mt-3 -mr-3 w-16 h-16 bg-cyber-cyan/5 rounded-full blur-xl group-hover:bg-cyber-cyan/10 transition-colors"></div>
          <div className="flex items-center gap-2 mb-2">
            <Terminal className="w-4 h-4 text-cyber-cyan flex-shrink-0" />
            <span className="text-xs font-bold font-mono text-white whitespace-nowrap">{t('sidebar.systemStatus')}</span>
            <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-ping flex-shrink-0"></span>
          </div>
          <div className="space-y-1 font-mono text-[11px] text-slate-300">
            <div className="flex justify-between">
              <span>{t('sidebar.environment')}</span>
              <span className="text-white font-semibold">{t('sidebar.production')}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('sidebar.slaMonitoring')}</span>
              <span className="text-emerald-400 font-semibold">{t('sidebar.active')}</span>
            </div>
          </div>
        </div>
      ) : (
        <div 
          className="p-3 mx-auto mb-4 w-12 rounded-xl bg-soc-surface border border-soc-border/80 shadow-lg relative overflow-hidden group cursor-pointer flex justify-center items-center"
          title={t('sidebar.systemStatus')}
        >
          <div className="absolute top-0 right-0 -mt-2 -mr-2 w-8 h-8 bg-cyber-cyan/5 rounded-full blur-xl group-hover:bg-cyber-cyan/10 transition-colors"></div>
          <div className="relative">
            <Terminal className="w-5 h-5 text-cyber-cyan" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500"></span>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
