import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { X, UserCheck, AlertTriangle, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserFormModal = ({ isOpen, onClose, onSuccess, userToEdit }) => {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [role, setRole] = useState('Technicien');
  const [departement, setDepartement] = useState('IT');
  const [telephone, setTelephone] = useState('');

  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (userToEdit) {
      setNom(userToEdit.nom || '');
      setPrenom(userToEdit.prenom || '');
      setEmail(userToEdit.email || '');
      setRole(userToEdit.role || 'Technicien');
      setDepartement(userToEdit.departement || 'IT');
      setTelephone(userToEdit.telephone || '');
      setMotDePasse(''); // On ne change pas si vide en édition
    } else {
      setNom('');
      setPrenom('');
      setEmail('');
      setMotDePasse('Security@2026');
      setRole('Technicien');
      setDepartement('IT');
      setTelephone('+212 6 00 00 00 00');
    }
    setErreur('');
  }, [userToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setLoading(true);

    try {
      const payload = {
        nom,
        prenom,
        email,
        role,
        departement,
        telephone,
      };
      if (motDePasse && motDePasse.trim()) {
        payload.motDePasse = motDePasse;
      }

      if (userToEdit) {
        await api.put(`/users/${userToEdit._id}`, payload);
      } else {
        if (!motDePasse) throw new Error("Le mot de passe est obligatoire pour un nouveau compte.");
        await api.post('/users', payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setErreur(err.response?.data?.message || err.message || "Erreur lors de l'enregistrement de l'utilisateur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-soc-card border border-soc-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl my-auto"
        >
          <div className="p-5 bg-soc-surface border-b border-soc-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-purple-400" />
              <h3 className="text-base font-extrabold text-white uppercase font-mono">
                {userToEdit ? "Modifier le Compte SOC" : "Créer un Nouvel Utilisateur"}
              </h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            {erreur && (
              <div className="p-3 bg-cyber-red/10 border border-cyber-red/40 text-cyber-red rounded-lg flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{erreur}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Prénom *</label>
                <input type="text" required value={prenom} onChange={(e) => setPrenom(e.target.value)} placeholder="Jean" className="input-soc text-sm font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Nom *</label>
                <input type="text" required value={nom} onChange={(e) => setNom(e.target.value)} placeholder="DUPONT" className="input-soc text-sm font-bold" />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1 font-mono">Adresse Email (Login) *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="j.dupont@security.soc" disabled={!!userToEdit} className={`input-soc font-mono ${userToEdit ? 'opacity-60 cursor-not-allowed bg-soc-surface' : ''}`} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-purple-300 mb-1 font-mono">Rôle Cyber (RBAC) *</label>
                <select required value={role} onChange={(e) => setRole(e.target.value)} className="input-soc font-mono font-bold text-cyber-cyan bg-soc-dark">
                  <option value="Technicien">Technicien</option>
                  <option value="Analyste Sécurité">Analyste Sécurité</option>
                  <option value="Administrateur">Administrateur</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Département *</label>
                <select value={departement} onChange={(e) => setDepartement(e.target.value)} className="input-soc font-mono font-semibold">
                  <option value="IT">IT & Support</option>
                  <option value="Direction Cybersécurité">Direction Cybersécurité</option>
                  <option value="SOC Opérationnel">SOC Opérationnel</option>
                  <option value="Audit & Conformité">Audit & Conformité</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1 font-mono">Téléphone d'astreinte / Contact</label>
              <input type="text" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+212 6 ..." className="input-soc font-mono text-xs" />
            </div>

            <div className="bg-soc-surface/60 p-3.5 rounded-xl border border-soc-border space-y-2">
              <label className="block font-extrabold text-cyber-yellow mb-1 font-mono flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5" />
                {userToEdit ? "Nouveau Mot de Passe (laisser vide si inchangé)" : "Mot de passe Initial (Bcrypt 10 tours) *"}
              </label>
              <input
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder={userToEdit ? "•••••••••••• (inchangé)" : "Ex: Security@2026"}
                minLength={6}
                className="input-soc text-xs font-mono"
              />
              {!userToEdit && (
                <p className="text-[10px] font-mono text-slate-400">
                  Par défaut lors de la démo : <strong className="text-white">Security@2026</strong>
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-soc-border flex justify-end gap-3">
              <button type="button" onClick={onClose} className="btn-secondary px-5 py-2 font-mono font-bold uppercase">
                Annuler
              </button>
              <button type="submit" disabled={loading} className="btn-cyan px-6 py-2 font-mono font-extrabold uppercase tracking-wider">
                {loading ? 'Enregistrement...' : userToEdit ? 'Mettre à jour le profil' : 'Créer le Compte'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default UserFormModal;
