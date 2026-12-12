import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import UserFormModal from '../components/users/UserFormModal';
import ConfirmModal from '../components/common/ConfirmModal';
import { Users as UsersIcon, Plus, Search, Filter, Edit, Trash2, UserCheck, RefreshCw, Shield, Lock, Mail, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

const Users = () => {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtres
  const [filterRole, setFilterRole] = useState('Tous');
  const [filterDept, setFilterDept] = useState('Tous');
  const [search, setSearch] = useState('');

  // Modale
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);
  const [deleteModalConfig, setDeleteModalConfig] = useState({ isOpen: false, id: null, email: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { role: filterRole, departement: filterDept, search } });
      if (res.data.success) {
        setUsers(res.data.users || []);
      }
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filterRole, filterDept]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleDelete = async (id, email) => {
    setDeleteModalConfig({ isOpen: true, id, email });
  };

  const confirmDelete = async () => {
    const { id } = deleteModalConfig;
    if (!id) return;
    try {
      const res = await api.delete(`/users/${id}`);
      if (res.data.success) {
        setUsers((prev) => prev.filter((u) => u._id !== id));
      }
    } catch (error) {
      alert("Erreur lors de la suppression : " + (error.response?.data?.message || error.message));
    }
    setDeleteModalConfig({ isOpen: false, id: null, email: '' });
  };

  const getBadgeColor = (role) => {
    switch (role) {
      case 'Administrateur': return 'bg-purple-500/20 text-purple-300 border border-purple-500/40 font-extrabold shadow-md';
      case 'Analyste Sécurité': return 'bg-cyan-500/20 text-cyber-cyan border border-cyber-cyan/40 font-bold';
      default: return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold';
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-soc-card border border-soc-border p-8 rounded-2xl text-center max-w-lg mx-auto mt-12">
        <Lock className="w-12 h-12 text-cyber-red mx-auto mb-3 animate-bounce" />
        <h3 className="text-lg font-extrabold text-white">ACCÈS RESTREINT (RBAC)</h3>
        <p className="text-xs font-mono text-slate-300 mt-2 leading-relaxed">
          Le Module 2 (Gestion des Utilisateurs & Rôles) est strictement réservé au profil <strong>Administrateur</strong>. Vous êtes actuellement connecté en tant que <strong>{currentUser?.role || 'Utilisateur'}</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <UsersIcon className="w-6 h-6 text-purple-400 animate-pulse" />
            GESTION DES UTILISATEURS & CONTRÔLE D'ACCÈS RBAC ({users.length})
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Administration des comptes, privilèges d'audit (Admin, Analyste Sécurité, Technicien) et révocation
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => { setUserToEdit(null); setIsFormOpen(true); }}
            className="btn-cyan px-4 py-2.5 font-bold text-xs uppercase tracking-wider font-mono shadow-glow-cyan"
          >
            <Plus className="w-4 h-4" /> Créer un Utilisateur
          </button>
          <button onClick={fetchUsers} className="btn-secondary px-3 py-2.5 text-xs font-mono" title="Actualiser">
            <RefreshCw className={`w-4 h-4 text-cyber-cyan ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Barre de Recherche & Filtres */}
      <div className="bg-soc-card border border-soc-border p-4 rounded-xl shadow-md flex flex-col lg:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="w-full lg:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par Nom, Email, ou Téléphone..."
            className="input-soc pl-10 text-xs font-mono"
          />
        </form>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-bold font-mono">
            <Filter className="w-3.5 h-3.5 text-cyber-cyan" /> Filtres :
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-purple-300"
          >
            <option value="Tous">Rôle : Tous</option>
            <option value="Administrateur">Administrateurs</option>
            <option value="Analyste Sécurité">Analyste Sécurité</option>
            <option value="Technicien">Technicien</option>
          </select>

          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-cyber-cyan"
          >
            <option value="Tous">Dépt : Tous</option>
            <option value="Direction Cybersécurité">Direction Cybersécurité</option>
            <option value="SOC Opérationnel">SOC Opérationnel</option>
            <option value="IT">IT & Support</option>
            <option value="Audit & Conformité">Audit & Conformité</option>
          </select>
        </div>
      </div>

      {/* Grille des Utilisateurs */}
      {loading && users.length === 0 ? (
        <div className="p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold">
          ⚡ CHARGEMENT DU REGISTRE DES COMPTES SOC...
        </div>
      ) : users.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs font-mono bg-soc-card rounded-2xl border border-soc-border">
          <UsersIcon className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-600" />
          Aucun utilisateur trouvé dans la base de données.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {users.map((u, idx) => (
            <motion.div
              key={u._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-soc-card border border-soc-border hover:border-purple-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500 to-cyber-cyan p-0.5 shadow-md">
                      <div className="w-full h-full bg-soc-dark rounded-[10px] flex items-center justify-center text-base font-extrabold font-mono text-white">
                        {u.prenom?.charAt(0)}{u.nom?.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-base tracking-wide flex items-center gap-1.5">
                        {u.prenom} {u.nom}
                      </h4>
                      <span className="text-xs font-mono text-slate-400 block">
                        Dépt : {u.departement}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 py-3 border-y border-soc-border/60 my-3 text-xs font-mono text-slate-300">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Mail className="w-3.5 h-3.5 text-cyber-cyan flex-shrink-0" />
                    <span className="truncate">{u.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{u.telephone || 'Non spécifié'}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-400 text-[11px]">Niveau d'Accès :</span>
                    <span className={`text-[10px] px-2.5 py-1 rounded-md font-mono ${getBadgeColor(u.role)}`}>
                      {u.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Créé le {new Date(u.createdAt || Date.now()).toLocaleDateString('fr-FR')}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setUserToEdit(u); setIsFormOpen(true); }}
                    className="p-2 rounded-lg bg-soc-surface hover:bg-purple-500 hover:text-white text-slate-400 transition-colors shadow"
                    title="Modifier le compte"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  {currentUser?._id !== u._id ? (
                    <button
                      onClick={() => handleDelete(u._id, u.email)}
                      className="p-2 rounded-lg bg-soc-surface hover:bg-cyber-red hover:text-white text-cyber-red transition-colors shadow"
                      title="Supprimer l'utilisateur"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="text-[10px] text-cyber-cyan font-bold">(Vous)</span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modale Utilisateur */}
      <UserFormModal
        isOpen={isFormOpen}
        userToEdit={userToEdit}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchUsers}
      />

      {/* Modale de Confirmation de Suppression */}
      <ConfirmModal
        isOpen={deleteModalConfig.isOpen}
        onClose={() => setDeleteModalConfig({ isOpen: false, id: null, email: '' })}
        onConfirm={confirmDelete}
        title="Suppression de compte"
        message={`Confirmez-vous la suppression définitive du compte SOC "${deleteModalConfig.email}" ? Cette action révoquera immédiatement tous ses jetons d'accès.`}
        confirmText="Supprimer"
      />
    </div>
  );
};

export default Users;
