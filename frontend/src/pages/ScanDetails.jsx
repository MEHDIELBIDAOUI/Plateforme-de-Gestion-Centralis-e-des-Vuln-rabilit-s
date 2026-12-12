import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Target, Clock, ShieldCheck, AlertTriangle, RefreshCw, XCircle, Info, FileSearch, CheckCircle2, Calendar, Server, Play, StopCircle, Bug
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import ScanVulnerabilitiesTable from '../components/scans/ScanVulnerabilitiesTable';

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

const ScanDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchScanDetails = async () => {
      try {
        const res = await api.get(`/scans/${id}`);
        if (res.data.success) {
          setScan(res.data.data);
        } else {
          setError('Scan introuvable.');
        }
      } catch (err) {
        console.error('Erreur chargement détails scan:', err);
        setError('Erreur lors du chargement des détails du scan.');
      } finally {
        setLoading(false);
      }
    };

    fetchScanDetails();
    // Refresh periodically if scan is running
    const interval = setInterval(() => {
      if (scan && ['En attente', 'En cours', 'Terminé', 'Résultats analysés'].includes(scan.statut)) {
        api.get(`/scans/${id}`).then(res => {
          if (res.data.success) setScan(res.data.data);
        });
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [id, scan?.statut]);

  const handleCancelScan = async () => {
    try {
      const res = await api.put(`/scans/${id}/cancel`);
      if (res.data.success) {
        setScan(res.data.data);
      }
    } catch {
      alert("Erreur lors de l'annulation du scan.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-cyber-cyan font-mono">
        <RefreshCw className="w-8 h-8 animate-spin mb-4" />
        <p className="animate-pulse text-sm">Récupération des détails du scan...</p>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="bg-soc-card border border-cyber-red/30 rounded-2xl p-8 text-center max-w-2xl mx-auto mt-12">
        <AlertTriangle className="w-12 h-12 text-cyber-red mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white font-mono mb-2">Erreur</h2>
        <p className="text-slate-400 mb-6">{error || 'Le scan demandé n\'existe pas.'}</p>
        <button onClick={() => navigate('/scans')} className="btn-secondary px-4 py-2 flex items-center gap-2 mx-auto">
          <ArrowLeft className="w-4 h-4" /> Retour aux scans
        </button>
      </div>
    );
  }

  const status = getStatusConfig(scan.statut);
  const StatusIcon = status.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-soc-border pb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/scans')}
            className="p-2 text-slate-400 hover:text-white hover:bg-soc-surface rounded-xl transition-colors"
            title="Retour"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-white font-mono">{scan.nom}</h1>
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold font-mono uppercase ${status.color}`}>
                <StatusIcon className={`w-3.5 h-3.5 ${status.anim}`} />
                {scan.statut}
              </div>
            </div>
            <p className="text-sm font-mono text-slate-400 mt-1 flex items-center gap-2">
              <Target className="w-4 h-4 text-cyber-cyan" />
              Cible: <span className="text-white">{scan.cible}</span>
              <span className="text-slate-600">|</span>
              Mode: <span className="text-cyber-cyan">{scan.modeScan || 'Vulnerability Scan'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(['En attente', 'En cours'].includes(scan.statut) || scan.statut === 'Planifié') && (
            <button
              onClick={handleCancelScan}
              className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
            >
              <StopCircle className="w-4 h-4" /> Annuler le scan
            </button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-soc-card border border-soc-border rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-mono text-slate-400 uppercase">Vulnérabilités</span>
            <div className="p-2 bg-cyber-red/10 rounded-lg"><Bug className="w-5 h-5 text-cyber-red" /></div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{scan.nbVulnerabilitesLiees}</div>
        </div>

        <div className="bg-soc-card border border-soc-border rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-mono text-slate-400 uppercase">Actifs Analysés</span>
            <div className="p-2 bg-cyber-cyan/10 rounded-lg"><Server className="w-5 h-5 text-cyber-cyan" /></div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{scan.nbActifsAnalyses || 0}</div>
        </div>

        <div className="bg-soc-card border border-soc-border rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-mono text-slate-400 uppercase">Progression</span>
            <div className="p-2 bg-blue-400/10 rounded-lg"><Play className="w-5 h-5 text-blue-400" /></div>
          </div>
          <div className="flex items-end gap-3 mt-1">
            <div className="text-3xl font-extrabold text-white font-mono">{scan.progression || 0}%</div>
            <div className="flex-1 mb-2 h-1.5 bg-soc-dark rounded-full overflow-hidden">
              <div className="h-full bg-blue-400 transition-all duration-500" style={{ width: `${scan.progression || 0}%` }}></div>
            </div>
          </div>
        </div>

        <div className="bg-soc-card border border-soc-border rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-mono text-slate-400 uppercase">Durée</span>
            <div className="p-2 bg-emerald-400/10 rounded-lg"><Clock className="w-5 h-5 text-emerald-400" /></div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">{scan.duree || '—'}</div>
        </div>
      </div>

      {/* Infos additionnelles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-soc-card border border-soc-border rounded-xl p-5 shadow-lg shadow-cyber-cyan/5 sticky top-24">
            <h3 className="text-sm font-bold text-white font-mono mb-5 flex items-center gap-2 border-b border-soc-border pb-3">
              <Info className="w-5 h-5 text-cyber-cyan" /> INFORMATIONS
            </h3>
            <div className="space-y-4">
              <div className="bg-soc-dark/50 border border-soc-border/50 rounded-lg p-3">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Type de cible</div>
                <div className="text-sm font-bold text-white">{scan.type}</div>
              </div>

              <div className="bg-soc-dark/50 border border-soc-border/50 rounded-lg p-3">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Lancé par</div>
                <div className="text-sm font-bold text-cyber-cyan flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-cyber-cyan/20 flex items-center justify-center text-xs text-cyber-cyan">{scan.lanceParNom.charAt(0)}</div>
                  {scan.lanceParNom}
                </div>
              </div>

              <div className="bg-soc-dark/50 border border-soc-border/50 rounded-lg p-3 flex justify-between items-center">
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Début</div>
                  <div className="text-xs text-white font-mono flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {scan.dateDebut ? new Date(scan.dateDebut).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                  </div>
                </div>
                <div className="h-6 border-l border-soc-border mx-2"></div>
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 text-right">Fin</div>
                  <div className="text-xs text-white font-mono flex items-center justify-end gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {scan.dateFin ? new Date(scan.dateFin).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                  </div>
                </div>
              </div>
            </div>
            {scan.messageErreur && (
              <div className="mt-4 p-3 bg-cyber-red/10 border border-cyber-red/30 rounded-lg text-xs font-mono text-cyber-red">
                <div className="font-bold mb-1">Erreur:</div>
                {scan.messageErreur}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <ScanVulnerabilitiesTable scan={scan} vulnerabilities={scan.vulnerabilities || []} loading={false} />
        </div>
      </div>
    </motion.div>
  );
};

export default ScanDetails;
