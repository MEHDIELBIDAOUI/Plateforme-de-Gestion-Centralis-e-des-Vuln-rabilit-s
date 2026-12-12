import React, { useState, useEffect, useCallback } from 'react';
import {
  Target, Search, Plus, RefreshCw, XCircle, Clock, ShieldCheck, AlertTriangle,
  Info, Loader2, Trash2, UploadCloud, CheckCircle2, FileSearch, ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import NewScanModal from '../components/scans/NewScanModal';
import ImportScanModal from '../components/scans/ImportScanModal';

const ACTIVE_STATUSES = ['En attente', 'En cours', 'Terminé', 'Résultats analysés'];

const Scans = () => {
  const navigate = useNavigate();
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [scanToDelete, setScanToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchScans = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/scans');
      if (res.data.success) setScans(res.data.data);
    } catch (error) {
      console.error('Erreur chargement scans:', error.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScans();
    const interval = setInterval(() => fetchScans(true), 3000);
    return () => clearInterval(interval);
  }, [fetchScans]);

  const handleCancelScan = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await api.put(`/scans/${id}/cancel`);
      if (res.data.success) {
        setScans((prev) => prev.map((s) => (s._id === id ? res.data.data : s)));
      }
    } catch {
      alert("Erreur lors de l'annulation du scan.");
    }
  };

  const handleDeleteScan = async () => {
    if (!scanToDelete) return;
    try {
      const res = await api.delete(`/scans/${scanToDelete._id}`);
      if (res.data.success) {
        setScans((prev) => prev.filter((s) => s._id !== scanToDelete._id));
        setIsDeleteModalOpen(false);
        setScanToDelete(null);
      }
    } catch {
      alert('Erreur lors de la suppression du scan.');
    }
  };

  const filteredScans = scans.filter(
    (scan) =>
      scan.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.cible.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (scan.modeScan || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusConfig = (statut) => {
    switch (statut) {
      case 'Planifié': return { color: 'text-purple-400 bg-purple-400/10 border-purple-400/30', icon: Clock, anim: '' };
      case 'En attente': return { color: 'text-amber-400 bg-amber-400/10 border-amber-400/30', icon: Clock, anim: 'animate-pulse' };
      case 'En cours': return { color: 'text-cyber-cyan bg-cyber-cyan/10 border-cyber-cyan/50', icon: RefreshCw, anim: 'animate-spin' };
      case 'Terminé': return { color: 'text-blue-400 bg-blue-400/10 border-blue-400/30', icon: CheckCircle2, anim: '' };
      case 'Résultats analysés': return { color: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/30', icon: FileSearch, anim: '' };
      case 'Vulnérabilités déclarées': return { color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30', icon: ShieldCheck, anim: '' };
      case 'Échec': return { color: 'text-cyber-red bg-cyber-red/10 border-cyber-red/30', icon: AlertTriangle, anim: '' };
      case 'Annulé': return { color: 'text-slate-400 bg-slate-400/10 border-slate-400/30', icon: XCircle, anim: '' };
      default: return { color: 'text-slate-400 bg-slate-400/10 border-slate-400/30', icon: Info, anim: '' };
    }
  };

  const getVulnCount = (scan) => scan.nbVulnerabilitesLiees ?? scan.nbVulnerabilitesCreees ?? scan.nbVulnerabilitesTrouvees ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3 font-mono">
            <Target className="w-8 h-8 text-cyber-cyan" />
            SCANS DE VULNÉRABILITÉS
          </h1>
          <p className="text-sm font-mono text-slate-400 mt-1">
            Cliquez sur un scan pour afficher tous ses détails
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un scan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-soc-card border border-soc-border rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan transition-colors w-64"
            />
          </div>
          <button onClick={() => setIsImportModalOpen(true)} className="btn-secondary flex items-center gap-2 px-4 py-2">
            <UploadCloud className="w-5 h-5" />
            <span>Importer</span>
          </button>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2 px-4 py-2">
            <Plus className="w-5 h-5" />
            <span>Nouveau Scan</span>
          </button>
        </div>
      </div>

      {/* Tableau des scans */}
      <div className="bg-soc-card border border-soc-border rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-3 border-b border-soc-border bg-soc-surface">
          <h2 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Historique des scans</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-soc-dark/50 border-b border-soc-border text-xs uppercase tracking-wider text-slate-400 font-mono">
                <th className="px-4 py-3 w-8" />
                <th className="px-4 py-3 font-semibold">Nom / Mode</th>
                <th className="px-4 py-3 font-semibold">Cible</th>
                <th className="px-4 py-3 font-semibold">Progression</th>
                <th className="px-4 py-3 font-semibold text-center">Statut</th>
                <th className="px-4 py-3 font-semibold text-center">Vulnérabilités</th>
                <th className="px-4 py-3 font-semibold text-center">Date</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border/50 text-sm">
              {loading && scans.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-cyber-cyan mb-3" />
                    <p className="font-mono animate-pulse">Chargement des scans...</p>
                  </td>
                </tr>
              ) : filteredScans.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-slate-400 font-mono">Aucun scan trouvé.</td>
                </tr>
              ) : (
                filteredScans.map((scan, idx) => {
                  const status = getStatusConfig(scan.statut);
                  const StatusIcon = status.icon;
                  const vulnCount = getVulnCount(scan);
                  return (
                    <motion.tr
                      key={scan._id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      onClick={() => navigate(`/scans/${scan._id}`)}
                      className="cursor-pointer transition-colors hover:bg-soc-surface/50 border-l-2 border-l-transparent hover:border-l-cyber-cyan"
                    >
                      <td className="px-4 py-3">
                        <ChevronRight className="w-4 h-4 transition-transform text-slate-600 group-hover:text-cyber-cyan" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-white">{scan.nom}</div>
                        <div className="text-xs text-cyber-cyan font-mono">{scan.modeScan || 'Vulnerability Scan'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-slate-300 bg-soc-dark px-2 py-1 rounded border border-soc-border">
                          {scan.cible}
                        </span>
                      </td>
                      <td className="px-4 py-3 min-w-[120px]">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-soc-dark rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${scan.statut === 'Échec' ? 'bg-cyber-red' : 'bg-cyber-cyan'}`}
                              style={{ width: `${scan.progression || 0}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-slate-500">{scan.progression || 0}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold font-mono uppercase ${status.color}`}>
                          <StatusIcon className={`w-3 h-3 ${status.anim}`} />
                          {scan.statut}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded border ${
                          vulnCount > 0
                            ? 'bg-cyber-red/20 text-cyber-red border-cyber-red/50'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {vulnCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-[10px] font-mono text-slate-500">
                        {scan.dateDebut ? new Date(scan.dateDebut).toLocaleDateString('fr-FR') : '—'}
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          {(ACTIVE_STATUSES.includes(scan.statut) || scan.statut === 'Planifié') && (
                            <button onClick={(e) => handleCancelScan(scan._id, e)} className="p-1.5 text-slate-400 hover:text-amber-400 rounded-lg" title="Annuler">
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => { setScanToDelete(scan); setIsDeleteModalOpen(true); }}
                            className="p-1.5 text-slate-400 hover:text-cyber-red rounded-lg"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewScanModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onScanCreated={(newScan) => {
          setScans((prev) => [newScan, ...prev]);
          navigate(`/scans/${newScan._id}`);
        }}
      />
      <ImportScanModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onScanImported={(newScan) => {
          setScans((prev) => [newScan, ...prev]);
          navigate(`/scans/${newScan._id}`);
        }}
      />

      <AnimatePresence>
        {isDeleteModalOpen && scanToDelete && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsDeleteModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-soc-card border border-cyber-red/30 rounded-2xl overflow-hidden">
              <div className="p-6 text-center space-y-4">
                <AlertTriangle className="w-12 h-12 text-cyber-red mx-auto" />
                <h2 className="text-xl font-bold text-white font-mono">SUPPRESSION DU SCAN</h2>
                <p className="text-sm text-slate-300">
                  Supprimer le scan <span className="font-bold text-white">&quot;{scanToDelete.nom}&quot;</span> ?
                  Les vulnérabilités déjà déclarées seront conservées.
                </p>
              </div>
              <div className="px-6 py-4 border-t border-soc-border bg-soc-surface flex gap-3">
                <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 px-4 py-2.5 rounded-xl text-sm text-slate-300 border border-soc-border">Annuler</button>
                <button onClick={handleDeleteScan} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-cyber-red flex items-center justify-center gap-2">
                  <Trash2 className="w-4 h-4" /> Confirmer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Scans;
