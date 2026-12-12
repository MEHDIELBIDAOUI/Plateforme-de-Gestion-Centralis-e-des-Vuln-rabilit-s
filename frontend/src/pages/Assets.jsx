import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AssetFormModal from '../components/assets/AssetFormModal';
import ConfirmModal from '../components/common/ConfirmModal';
import { Server, Plus, Search, Filter, Edit, Trash2, ShieldAlert, CheckCircle, RefreshCw, Terminal, Globe, HardDrive, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

const Assets = () => {
  const { isAnalyst, isAdmin } = useAuth();
  const [assets, setAssets] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtres
  const [filterType, setFilterType] = useState('Tous');
  const [filterDept, setFilterDept] = useState('Tous');
  const [search, setSearch] = useState('');

  // Modale
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [assetToEdit, setAssetToEdit] = useState(null);
  const [deleteModalConfig, setDeleteModalConfig] = useState({ isOpen: false, id: null, nom: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAssets, resAssign] = await Promise.all([
        api.get('/assets', { params: { type: filterType, departement: filterDept, search } }),
        api.get('/users/assignees/list')
      ]);
      if (resAssets.data.success) setAssets(resAssets.data.assets || []);
      if (resAssign.data.success) setAssignees(resAssign.data.assignees || []);
    } catch (error) {
      console.error('Erreur chargement des actifs:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterType, filterDept]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleDelete = async (id, nom) => {
    setDeleteModalConfig({ isOpen: true, id, nom });
  };

  const confirmDelete = async () => {
    const { id } = deleteModalConfig;
    if (!id) return;
    try {
      const res = await api.delete(`/assets/${id}`);
      if (res.data.success) {
        setAssets(prev => prev.filter(a => a._id !== id));
      }
    } catch (error) {
      alert("Erreur lors de la suppression : " + (error.response?.data?.message || error.message));
    }
    setDeleteModalConfig({ isOpen: false, id: null, nom: '' });
  };

  const getAssetIcon = (type) => {
    switch (type) {
      case 'Firewall': return <ShieldAlert className="w-5 h-5 text-cyber-orange" />;
      case 'Base de données': return <HardDrive className="w-5 h-5 text-purple-400" />;
      case 'Cloud': return <Globe className="w-5 h-5 text-cyber-cyan" />;
      case 'Routeur': return <Cpu className="w-5 h-5 text-emerald-400" />;
      default: return <Server className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <Server className="w-6 h-6 text-cyber-cyan animate-pulse" />
            INVENTAIRE DES ACTIFS INFORMATIQUES ({assets.length})
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Cartographie des serveurs, pare-feux, bases de données et postes sous surveillance
          </p>
        </div>

        <div className="flex items-center gap-3">
          {(isAnalyst || isAdmin) && (
            <button
              onClick={() => { setAssetToEdit(null); setIsFormOpen(true); }}
              className="btn-cyan px-4 py-2.5 font-bold text-xs uppercase tracking-wider font-mono shadow-glow-cyan"
            >
              <Plus className="w-4 h-4" /> Ajouter un Actif
            </button>
          )}
          <button onClick={fetchData} className="btn-secondary px-3 py-2.5 text-xs font-mono" title="Actualiser">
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
            placeholder="Rechercher par Nom, IP, Hostname ou OS..."
            className="input-soc pl-10 text-xs font-mono"
          />
        </form>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-bold font-mono">
            <Filter className="w-3.5 h-3.5 text-cyber-cyan" /> Filtres :
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-cyber-cyan"
          >
            <option value="Tous">Type : Tous</option>
            <option value="Serveur">Serveurs</option>
            <option value="Firewall">Firewalls</option>
            <option value="Base de données">Bases de données</option>
            <option value="Routeur">Routeurs & VPN</option>
            <option value="Cloud">Cloud / K8S</option>
            <option value="Poste de travail">Postes de travail</option>
          </select>

          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-purple-300"
          >
            <option value="Tous">Dépt : Tous</option>
            <option value="IT">IT & Infra</option>
            <option value="Production">Production</option>
            <option value="Finance">Finance</option>
            <option value="RH">RH</option>
            <option value="R&D">R&D</option>
          </select>
        </div>
      </div>

      {/* Grille de Cartes des Actifs Informatiques */}
      {loading && assets.length === 0 ? (
        <div className="p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold">
          ⚡ RECHERCHE DES ÉQUIPEMENTS MONITORES SUR LE RÉSEAU...
        </div>
      ) : assets.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs font-mono bg-soc-card rounded-2xl border border-soc-border">
          <Server className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-600" />
          Aucun actif informatique trouvé.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((a, idx) => (
            <motion.div
              key={a._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-soc-card border border-soc-border hover:border-cyber-cyan/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-cyan/5 rounded-bl-full pointer-events-none group-hover:bg-cyber-cyan/10 transition-colors"></div>
              
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-soc-surface border border-soc-border shadow-inner">
                      {getAssetIcon(a.type)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-base tracking-wide flex items-center gap-1.5">
                        {a.nom}
                      </h4>
                      <span className="text-xs font-mono text-cyber-cyan font-bold block mt-0.5">
                        {a.adresseIP}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-full bg-soc-surface border border-soc-border uppercase text-slate-300">
                    {a.type}
                  </span>
                </div>

                <div className="space-y-2 py-3 border-y border-soc-border/60 my-3 text-xs font-mono text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Hostname:</span>
                    <span className="text-slate-200 truncate max-w-[180px]" title={a.hostname}>{a.hostname}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">OS / Kernel:</span>
                    <span className="text-white font-semibold truncate max-w-[180px]" title={a.systemeExploitation}>{a.systemeExploitation} ({a.version})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Département:</span>
                    <span className="text-purple-400 font-bold">{a.departement}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Responsable:</span>
                    <span className="text-slate-300">{a.responsableNom || 'Non affecté'}</span>
                  </div>
                </div>
              </div>

              {/* Badges Failles & Actions */}
              <div className="pt-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {a.vulnerabilitiesCount > 0 ? (
                    <span className={`badge ${a.hasCritical ? 'badge-critical' : 'badge-medium'} text-[11px]`}>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{a.vulnerabilitiesCount} faille(s) active(s)</span>
                    </span>
                  ) : (
                    <span className="badge badge-low text-[11px]">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Sécurisé (0 faille)</span>
                    </span>
                  )}
                </div>

                {(isAnalyst || isAdmin) && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setAssetToEdit(a); setIsFormOpen(true); }}
                      className="p-2 rounded-lg bg-soc-surface hover:bg-purple-500 hover:text-white text-slate-400 transition-colors shadow"
                      title="Modifier l'actif"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(a._id, a.nom)}
                      className="p-2 rounded-lg bg-soc-surface hover:bg-cyber-red hover:text-white text-cyber-red transition-colors shadow"
                      title="Retirer de l'inventaire"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modale d'ajout / modification */}
      <AssetFormModal
        isOpen={isFormOpen}
        assetToEdit={assetToEdit}
        assigneesList={assignees}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchData}
      />

      {/* Modale de Confirmation de Retrait */}
      <ConfirmModal
        isOpen={deleteModalConfig.isOpen}
        onClose={() => setDeleteModalConfig({ isOpen: false, id: null, nom: '' })}
        onConfirm={confirmDelete}
        title="Confirmation de retrait"
        message={`Confirmez-vous le retrait de l'actif "${deleteModalConfig.nom}" de la surveillance SOC ?`}
        confirmText="Retirer"
      />
    </div>
  );
};

export default Assets;
