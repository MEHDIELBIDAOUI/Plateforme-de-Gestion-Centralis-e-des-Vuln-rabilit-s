import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ProfileModal from '../common/ProfileModal';
import { motion } from 'framer-motion';

const Layout = () => {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-soc-dark text-soc-text selection:bg-cyber-cyan/30">
      <Navbar onOpenProfileModal={() => setIsProfileModalOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto p-6 bg-cyber-gradient">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-7xl mx-auto space-y-6 pb-12"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Modale de gestion du profil personnel et mot de passe (Module 1 & 10) */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
};

export default Layout;
