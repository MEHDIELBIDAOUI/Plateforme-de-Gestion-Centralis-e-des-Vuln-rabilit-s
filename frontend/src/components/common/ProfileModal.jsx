import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { X, User, Key, Check, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ProfileModal = ({ isOpen, onClose }) => {
  const { user, updateUserProfileLocal } = useAuth();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' ou 'password'

  // États du profil
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [departement, setDepartement] = useState('');

  // États du mot de passe
  const [ancienMotDePasse, setAncienMotDePasse] = useState('');
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
  const [confirmMotDePasse, setConfirmMotDePasse] = useState('');

  // Feedbacks
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setNom(user.nom || '');
      setPrenom(user.prenom || '');
      setTelephone(user.telephone || '');
      setDepartement(user.departement || '');
    }
    setSuccessMsg('');
    setErrorMsg('');
    setAncienMotDePasse('');
    setNouveauMotDePasse('');
    setConfirmMotDePasse('');
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.put('/auth/profile', { nom, prenom, telephone, departement });
      if (res.data.success) {
        updateUserProfileLocal(res.data.user);
        setSuccessMsg('Profil mis à jour avec succès dans la plateforme !');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Erreur lors de la mise à jour du profil.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    if (nouveauMotDePasse !== confirmMotDePasse) {
      setErrorMsg('Les nouveaux mots de passe ne correspondent pas.');
      setLoading(false);
      return;
    }

    try {
      const res = await api.put('/auth/change-password', { ancienMotDePasse, nouveauMotDePasse });
      if (res.data.success) {
        setSuccessMsg(res.data.message || 'Mot de passe modifié !');
        setAncienMotDePasse('');
        setNouveauMotDePasse('');
        setConfirmMotDePasse('');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'L\'ancien mot de passe est incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-soc-card border border-soc-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="p-5 bg-soc-surface border-b border-soc-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-cyber-cyan" />
              <h3 className="text-base font-bold text-white">Mon Espace Sécurité</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-soc-border bg-soc-dark/50">
            <button
              onClick={() => { setActiveTab('profile'); setSuccessMsg(''); setErrorMsg(''); }}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border-b-2 ${
                activeTab === 'profile'
                  ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-4 h-4" /> Informations Profil
            </button>
            <button
              onClick={() => { setActiveTab('password'); setSuccessMsg(''); setErrorMsg(''); }}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border-b-2 ${
                activeTab === 'password'
                  ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Key className="w-4 h-4" /> Sécurité & MDP
            </button>
          </div>

          <div className="p-6 space-y-4">
            {successMsg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-lg flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-cyber-red/10 border border-cyber-red/30 text-cyber-red text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {activeTab === 'profile' ? (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Adresse Email (Login invariant)</label>
                  <input type="text" value={user?.email || ''} disabled className="input-soc bg-soc-surface opacity-60 cursor-not-allowed text-xs font-mono" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Prénom *</label>
                    <input type="text" required value={prenom} onChange={(e) => setPrenom(e.target.value)} className="input-soc text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Nom *</label>
                    <input type="text" required value={nom} onChange={(e) => setNom(e.target.value)} className="input-soc text-xs" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Téléphone de contact SOC</label>
                  <input type="text" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+212 6 ..." className="input-soc text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Département *</label>
                  <input type="text" required value={departement} onChange={(e) => setDepartement(e.target.value)} className="input-soc text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Rôle Cyber (Attribué par Admin)</label>
                  <input type="text" value={user?.role || ''} disabled className="input-soc bg-soc-surface opacity-75 text-cyber-cyan font-bold font-mono text-xs cursor-not-allowed" />
                </div>

                <div className="pt-2">
                  <button type="submit" disabled={loading} className="btn-cyan w-full font-bold py-2.5">
                    {loading ? 'Enregistrement...' : 'Sauvegarder les modifications'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Ancien mot de passe *</label>
                  <input type="password" required value={ancienMotDePasse} onChange={(e) => setAncienMotDePasse(e.target.value)} className="input-soc text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nouveau mot de passe * (min. 6 caractères)</label>
                  <input type="password" required minLength={6} value={nouveauMotDePasse} onChange={(e) => setNouveauMotDePasse(e.target.value)} className="input-soc text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Confirmer le nouveau mot de passe *</label>
                  <input type="password" required minLength={6} value={confirmMotDePasse} onChange={(e) => setConfirmMotDePasse(e.target.value)} className="input-soc text-xs" />
                </div>

                <div className="pt-2">
                  <button type="submit" disabled={loading} className="btn-cyan w-full font-bold py-2.5">
                    {loading ? 'Vérification...' : 'Mettre à jour le mot de passe'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProfileModal;
