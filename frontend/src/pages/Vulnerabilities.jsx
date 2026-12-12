import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import VulnerabilityDetailModal from '../components/vulnerabilities/VulnerabilityDetailModal';
import VulnerabilityFormModal from '../components/vulnerabilities/VulnerabilityFormModal';
import ConfirmModal from '../components/common/ConfirmModal';
import {
  Bug,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  ShieldAlert,
  Calendar,
  AlertTriangle,
  Server,
  RefreshCw,
  Target,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';

const Vulnerabilities = () => {
  const { isAnalyst, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const scanOrigineFilter = searchParams.get('scanOrigine') || '';
  const [vulns, setVulns] = useState([]);
  const [assets, setAssets] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtres
  const [filterSeverite, setFilterSeverite] = useState('Tous');
  const [filterStatut, setFilterStatut] = useState('Tous');
  const [search, setSearch] = useState('');

  // Modales
  const [selectedVuln, setSelectedVuln] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [vulnToEdit, setVulnToEdit] = useState(null);
  const [deleteModalConfig, setDeleteModalConfig] = useState({ isOpen: false, id: null, titre: '' });

  const [filterScanInfo, setFilterScanInfo] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const vulnParams = { severite: filterSeverite, statut: filterStatut, search };
      if (scanOrigineFilter) vulnParams.scanOrigine = scanOrigineFilter;

      const requests = [
        api.get('/vulnerabilities', { params: vulnParams }),
        api.get('/assets'),
        api.get('/users/assignees/list'),
      ];
      if (scanOrigineFilter) {
        requests.push(api.get(`/scans/${scanOrigineFilter}`));
      }

      const results = await Promise.all(requests);
      const [resVuln, resAsset, resAssign, resScan] = results;

      if (resVuln.data.success) setVulns(resVuln.data.vulnerabilities || []);
      if (resAsset.data.success) setAssets(resAsset.data.assets || []);
      if (resAssign.data.success) setAssignees(resAssign.data.assignees || []);
      if (resScan?.data?.success) setFilterScanInfo(resScan.data.data);
      else setFilterScanInfo(null);
    } catch (error) {
      console.error('Erreur chargement des failles:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterSeverite, filterStatut, scanOrigineFilter]);

  const groupedVulns = React.useMemo(() => {
    const groups = {
      manual: {
        id: 'manual',
        name: 'Failles Manuelles / Sans Scan',
        date: null,
        vulns: []
      }
    };
    
    vulns.forEach(v => {
      if (v.scanOrigine) {
        const scanId = typeof v.scanOrigine === 'object' ? v.scanOrigine._id : v.scanOrigine;
        const scanName = typeof v.scanOrigine === 'object' ? v.scanOrigine.nom : `Scan ID: ${scanId}`;
        const scanDate = typeof v.scanOrigine === 'object' ? v.scanOrigine.dateDebut : null;
        
        if (!groups[scanId]) {
          groups[scanId] = {
            id: scanId,
            name: scanName,
            date: scanDate,
            vulns: []
          };
        }
        groups[scanId].vulns.push(v);
      } else {
        groups.manual.vulns.push(v);
      }
    });

    return Object.values(groups).sort((a, b) => {
      if (a.id === 'manual') return 1;
      if (b.id === 'manual') return -1;
      return new Date(b.date || 0) - new Date(a.date || 0);
    }).filter(g => g.vulns.length > 0);
  }, [vulns]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleDelete = async (id, titre) => {
    setDeleteModalConfig({ isOpen: true, id, titre });
  };

  const confirmDelete = async () => {
    const { id } = deleteModalConfig;
    if (!id) return;
    try {
      const res = await api.delete(`/vulnerabilities/${id}`);
      if (res.data.success) {
        setVulns((prev) => prev.filter((v) => v._id !== id));
      }
    } catch (error) {
      alert("Erreur lors de la suppression : " + (error.response?.data?.message || error.message));
    }
    setDeleteModalConfig({ isOpen: false, id: null, titre: '' });
  };

  const getSeveriteBadge = (sev) => {
    switch (sev) {
      case 'Critical': return 'badge-critical';
      case 'High': return 'badge-high';
      case 'Medium': return 'badge-medium';
      case 'Low': return 'badge-low';
      default: return 'badge-info';
    }
  };

  const getStatusBadge = (stat) => {
    switch (stat) {
      case 'Nouveau': return 'status-nouveau';
      case 'Assigné': return 'status-assigne';
      case 'En cours': return 'status-encours';
      case 'Corrigé': return 'status-corrige';
      case 'Fermé': return 'status-ferme';
      default: return 'status-ignore';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header et Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <Bug className="w-6 h-6 text-cyber-red animate-pulse" />
            CATALOGUE & GESTION DES VULNÉRABILITÉS
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Suivi du cycle de vie des failles (CVE / CVSS), affectations, SLA et remédiations
          </p>
        </div>

        <div className="flex items-center gap-3">
          {(isAnalyst || isAdmin) && (
            <button
              onClick={() => { setVulnToEdit(null); setIsFormOpen(true); }}
              className="btn-cyan px-4 py-2.5 font-bold text-xs uppercase tracking-wider font-mono shadow-glow-cyan"
            >
              <Plus className="w-4 h-4" /> Déclarer une faille
            </button>
          )}
          <button onClick={fetchData} className="btn-secondary px-3 py-2.5 text-xs font-mono" title="Actualiser">
            <RefreshCw className={`w-4 h-4 text-cyber-cyan ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {scanOrigineFilter && filterScanInfo && (
        <div className="bg-cyber-cyan/5 border border-cyber-cyan/30 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Target className="w-4 h-4 text-cyber-cyan shrink-0" />
            <span className="text-slate-300">
              Filtre actif — vulnérabilités du scan{' '}
              <span className="font-bold text-white font-mono">{filterScanInfo.nom}</span>
              {' '}({filterScanInfo.cible})
            </span>
          </div>
          <button
            onClick={() => setSearchParams({})}
            className="text-xs font-mono text-cyber-cyan hover:text-white flex items-center gap-1 shrink-0"
          >
            <X className="w-3.5 h-3.5" /> Retirer le filtre
          </button>
        </div>
      )}

      {/* Barre de Recherche & Filtres rapides */}
      <div className="bg-soc-card border border-soc-border p-4 rounded-xl shadow-md flex flex-col lg:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="w-full lg:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par CVE, Titre, IP ou Responsable..."
            className="input-soc pl-10 text-xs font-mono"
          />
        </form>

        <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-bold font-mono">
            <Filter className="w-3.5 h-3.5 text-cyber-cyan" /> Filtres :
          </div>
          <select
            value={filterSeverite}
            onChange={(e) => setFilterSeverite(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-cyber-cyan"
          >
            <option value="Tous">Sévérité : Toutes</option>
            <option value="Critical">Critical (≥ 9.0)</option>
            <option value="High">High (7.0 - 8.9)</option>
            <option value="Medium">Medium (4.0 - 6.9)</option>
            <option value="Low">Low (0.1 - 3.9)</option>
            <option value="Info">Info</option>
          </select>

          <select
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-purple-300"
          >
            <option value="Tous">Statut : Tous</option>
            <option value="Nouveau">Nouveau</option>
            <option value="Assigné">Assigné</option>
            <option value="En cours">En cours</option>
            <option value="Corrigé">Corrigé</option>
            <option value="Fermé">Fermé</option>
            <option value="Ignoré">Ignoré</option>
          </select>
        </div>
      </div>

      {/* Groupes de Vulnérabilités */}
      <div className="space-y-8">
        {loading && vulns.length === 0 ? (
          <div className="bg-soc-card border border-soc-border rounded-2xl shadow-xl overflow-hidden p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold">
            ⚡ SCAN ET CHARGEMENT DE LA BASE DE DONNÉES DE VULNÉRABILITÉS...
          </div>
        ) : vulns.length === 0 ? (
          <div className="bg-soc-card border border-soc-border rounded-2xl shadow-xl overflow-hidden p-12 text-center text-slate-400 text-xs font-mono">
            <Bug className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-600" />
            Aucune vulnérabilité ne correspond aux critères sélectionnés.
          </div>
        ) : (
          groupedVulns.map(group => (
            <div key={group.id} className="bg-soc-card border border-soc-border rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-soc-surface border-b border-soc-border px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {group.id === 'manual' ? (
                    <Bug className="w-5 h-5 text-purple-400 shrink-0" />
                  ) : (
                    <Target className="w-5 h-5 text-cyber-cyan shrink-0" />
                  )}
                  <h3 className="font-mono font-bold text-white uppercase tracking-wider text-sm flex items-center gap-3">
                    {group.name}
                    <span className="bg-soc-dark px-2.5 py-1 rounded-md text-[10px] font-mono text-cyber-cyan border border-cyber-cyan/30 shadow-[0_0_8px_rgba(0,255,255,0.2)]">
                      {group.vulns.length} faille(s)
                    </span>
                  </h3>
                </div>
                {group.date && (
                  <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5 shrink-0">
                    <Calendar className="w-3.5 h-3.5" />
                    Scan du {new Date(group.date).toLocaleDateString('fr-FR')} à {new Date(group.date).toLocaleTimeString('fr-FR')}
                  </div>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-sans text-xs">
                  <thead>
                    <tr className="bg-soc-dark/30 border-b border-soc-border font-mono text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      <th className="p-4">Sévérité / CVSS</th>
                      <th className="p-4">Vulnérabilité & CVE</th>
                      <th className="p-4">Actif Concerné</th>
                      <th className="p-4">SLA (Échéance)</th>
                      <th className="p-4">Statut</th>
                      <th className="p-4">Responsable</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soc-border/60">
                    {group.vulns.map((v, index) => {
                      const isSlaBreached = new Date(v.dateLimite) < new Date() && v.statut !== 'Corrigé' && v.statut !== 'Fermé';
                      return (
                        <motion.tr
                          key={v._id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.03 }}
                          className="hover:bg-soc-hover/60 transition-colors group"
                        >
                          <td className="p-4 whitespace-nowrap">
                            <span className={`badge ${getSeveriteBadge(v.severite)}`}>
                              <ShieldAlert className="w-3 h-3" />
                              <span>{v.severite}</span>
                              <span className="font-mono ml-0.5">({v.cvssScore})</span>
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="font-extrabold text-white text-sm hover:text-cyber-cyan transition-colors cursor-pointer line-clamp-1" onClick={() => { setSelectedVuln(v); setIsDetailOpen(true); }}>
                              {v.titre}
                            </div>
                            <div className="text-[11px] font-mono text-cyber-cyan flex items-center gap-2 mt-0.5">
                              <span className="bg-soc-dark px-1.5 py-0.5 rounded border border-soc-border font-bold">{v.cve || 'N/A'}</span>
                              <span className="text-slate-400">Découverte le {new Date(v.dateDecouverte || v.createdAt).toLocaleDateString()}</span>
                            </div>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <div className="font-bold text-slate-200 flex items-center gap-1.5">
                              <Server className="w-3.5 h-3.5 text-cyber-cyan" />
                              <span>{v.actifConcerne?.nom || 'Inconnu'}</span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                              {v.actifConcerne?.adresseIP} • {v.actifConcerne?.departement}
                            </div>
                          </td>
                          <td className="p-4 whitespace-nowrap font-mono">
                            <div className={`font-extrabold flex items-center gap-1.5 ${isSlaBreached ? 'text-amber-400 animate-pulse' : 'text-slate-300'}`}>
                              {isSlaBreached && <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                              <span>{new Date(v.dateLimite).toLocaleDateString('fr-FR')}</span>
                            </div>
                            {isSlaBreached && <span className="text-[9px] text-amber-400 block font-bold uppercase">SLA DÉPASSÉ</span>}
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <span className={`badge-status ${getStatusBadge(v.statut)}`}>
                              {v.statut}
                            </span>
                          </td>
                          <td className="p-4 whitespace-nowrap text-slate-300 font-mono font-semibold">
                            {v.responsable?.prenom ? `${v.responsable.prenom} ${v.responsable.nom}` : v.responsableNom || 'Non assigné'}
                          </td>
                          <td className="p-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => { setSelectedVuln(v); setIsDetailOpen(true); }}
                                className="p-2 rounded-lg bg-soc-surface hover:bg-cyber-cyan hover:text-soc-dark text-slate-300 transition-colors shadow"
                                title="Inspecter, Modifier statut ou Commenter"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {(isAnalyst || isAdmin) && (
                                <>
                                  <button
                                    onClick={() => { setVulnToEdit(v); setIsFormOpen(true); }}
                                    className="p-2 rounded-lg bg-soc-surface hover:bg-purple-500 hover:text-white text-slate-300 transition-colors shadow"
                                    title="Modifier les paramètres techniques"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(v._id, v.titre)}
                                    className="p-2 rounded-lg bg-soc-surface hover:bg-cyber-red hover:text-white text-cyber-red transition-colors shadow"
                                    title="Supprimer la faille"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modale de Détail (Statuts & Commentaires) */}
      <VulnerabilityDetailModal
        isOpen={isDetailOpen}
        vuln={selectedVuln}
        onClose={() => setIsDetailOpen(false)}
        onRefresh={() => {
          fetchData();
          // Rafraîchir la vue sélectionnée
          if (selectedVuln) {
            api.get(`/vulnerabilities/${selectedVuln._id}`).then(res => {
              if (res.data.success) setSelectedVuln(res.data.vulnerability);
            });
          }
        }}
      />

      {/* Modale Formulaire (Création / Edition) */}
      <VulnerabilityFormModal
        isOpen={isFormOpen}
        vulnToEdit={vulnToEdit}
        assetsList={assets}
        assigneesList={assignees}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchData}
      />

      <ConfirmModal
        isOpen={deleteModalConfig.isOpen}
        onClose={() => setDeleteModalConfig({ isOpen: false, id: null, titre: '' })}
        onConfirm={confirmDelete}
        title="Confirmation de suppression"
        message={`Confirmez-vous la suppression définitive de la faille "${deleteModalConfig.titre}" de la plateforme SOC ?`}
        confirmText="Supprimer"
      />
    </div>
  );
};

export default Vulnerabilities;
