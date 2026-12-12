import React, { useState, useEffect } from 'react';
import api from '../services/api';
import VulnerabilityDetailModal from '../components/vulnerabilities/VulnerabilityDetailModal';
import { Search, Filter, ShieldAlert, Bug, Server, User, Calendar, RotateCcw, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

const AdvancedSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Critères de recherche combinables (Module 8)
  const [cve, setCve] = useState('');
  const [ip, setIp] = useState('');
  const [nomActif, setNomActif] = useState('');
  const [departement, setDepartement] = useState('');
  const [severite, setSeverite] = useState('');
  const [statut, setStatut] = useState('');
  const [responsable, setResponsable] = useState('');

  // Modale détail
  const [selectedVuln, setSelectedVuln] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    try {
      const res = await api.get('/vulnerabilities/advanced-search/query', {
        params: {
          cve: cve.trim() || undefined,
          ip: ip.trim() || undefined,
          nomActif: nomActif.trim() || undefined,
          departement: departement || undefined,
          severite: severite || undefined,
          statut: statut || undefined,
          responsable: responsable.trim() || undefined,
        },
      });
      if (res.data.success) {
        setResults(res.data.vulnerabilities || []);
      }
    } catch (error) {
      console.error('Erreur recherche avancée:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Lancer une recherche initiale complète à l'ouverture de la page
    handleSearch();
  }, []);

  const handleReset = () => {
    setCve('');
    setIp('');
    setNomActif('');
    setDepartement('');
    setSeverite('');
    setStatut('');
    setResponsable('');
    setTimeout(() => handleSearch(), 100);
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
      {/* Header */}
      <div className="bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
          <Search className="w-6 h-6 text-cyber-cyan animate-pulse" />
          MOTEUR DE RECHERCHE MULTI-CRITÈRES (MODULE 8)
        </h2>
        <p className="text-xs font-mono text-slate-400 mt-0.5">
          Croisez instantanément les données (CVE, Adresse IP, Hostname, Département, Statut de résolution)
        </p>
      </div>

      {/* Formulaire Multi-Critères */}
      <form onSubmit={handleSearch} className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl space-y-4 text-xs font-mono">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-300 uppercase mb-1">Identifiant CVE / Titre :</label>
            <input
              type="text"
              value={cve}
              onChange={(e) => setCve(e.target.value)}
              placeholder="Ex: CVE-2021-44228 ou Apache..."
              className="input-soc text-xs font-bold text-cyber-cyan"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase mb-1">Adresse IP de l'Actif :</label>
            <input
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              placeholder="Ex: 192.168.10.5 ou 172.16..."
              className="input-soc text-xs font-bold text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase mb-1">Nom / Hostname Actif :</label>
            <input
              type="text"
              value={nomActif}
              onChange={(e) => setNomActif(e.target.value)}
              placeholder="Ex: AD-DC01, SRV-DB..."
              className="input-soc text-xs font-bold text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block font-bold text-slate-400 uppercase mb-1">Département Concerné :</label>
            <select value={departement} onChange={(e) => setDepartement(e.target.value)} className="input-soc text-xs font-bold text-purple-300 py-2">
              <option value="">Tous les départements</option>
              <option value="IT">IT & Support</option>
              <option value="Production">Production & Web</option>
              <option value="Finance">Finance & Comptabilité</option>
              <option value="RH">RH</option>
              <option value="R&D">R&D</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-400 uppercase mb-1">Sévérité (CVSS) :</label>
            <select value={severite} onChange={(e) => setSeverite(e.target.value)} className="input-soc text-xs font-bold text-cyber-red py-2">
              <option value="">Toutes sévérités</option>
              <option value="Critical">Critical (≥ 9.0)</option>
              <option value="High">High (7.0 - 8.9)</option>
              <option value="Medium">Medium (4.0 - 6.9)</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-400 uppercase mb-1">Statut de Remédiation :</label>
            <select value={statut} onChange={(e) => setStatut(e.target.value)} className="input-soc text-xs font-bold text-emerald-400 py-2">
              <option value="">Tous les statuts</option>
              <option value="Nouveau">Nouveau</option>
              <option value="Assigné">Assigné</option>
              <option value="En cours">En cours</option>
              <option value="Corrigé">Corrigé</option>
              <option value="Fermé">Fermé</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-400 uppercase mb-1">Responsable Assigné :</label>
            <input
              type="text"
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
              placeholder="Nom ou email..."
              className="input-soc text-xs font-bold text-white py-2"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-soc-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary px-5 py-2.5 font-mono font-bold uppercase flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            Réinitialiser les filtres
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-cyan px-8 py-2.5 font-mono font-extrabold uppercase tracking-wider shadow-glow-cyan flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Recherche en cours...' : 'Exécuter la requête croisée'}
          </button>
        </div>
      </form>

      {/* Tableau des Résultats */}
      <div className="bg-soc-card border border-soc-border rounded-2xl shadow-xl overflow-hidden">
        <div className="p-4 bg-soc-surface border-b border-soc-border flex items-center justify-between font-mono text-xs text-white font-bold">
          <span>RÉSULTATS DE LA RECHERCHE CROISÉE</span>
          <span className="bg-cyber-cyan/20 border border-cyber-cyan text-cyber-cyan px-3 py-0.5 rounded-full">
            {results.length} vulnérabilité(s) identifiée(s)
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold">
            ⚡ EXÉCUTION DE LA REQUÊTE SUR LES ARTIFACTS SOC...
          </div>
        ) : results.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-mono">
            <Bug className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-600" />
            Aucune vulnérabilité ne correspond à la combinaison de critères saisie.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans text-xs">
              <thead>
                <tr className="bg-soc-dark border-b border-soc-border font-mono text-[11px] uppercase tracking-wider text-slate-300 font-bold">
                  <th className="p-4">Sévérité</th>
                  <th className="p-4">Vulnérabilité & CVE</th>
                  <th className="p-4">Actif Informatique</th>
                  <th className="p-4">IP & Département</th>
                  <th className="p-4">Statut</th>
                  <th className="p-4">Responsable</th>
                  <th className="p-4 text-right">Détails</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soc-border/60">
                {results.map((v, index) => (
                  <motion.tr
                    key={v._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-soc-hover/50 transition-colors"
                  >
                    <td className="p-4 whitespace-nowrap">
                      <span className={`badge ${getSeveriteBadge(v.severite)}`}>
                        <ShieldAlert className="w-3 h-3" />
                        {v.severite} ({v.cvssScore})
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-extrabold text-white text-sm hover:text-cyber-cyan transition-colors cursor-pointer line-clamp-1" onClick={() => { setSelectedVuln(v); setIsDetailOpen(true); }}>
                        {v.titre}
                      </div>
                      <span className="text-[11px] font-mono text-cyber-cyan block mt-0.5 font-bold">
                        {v.cve || 'CVE Inconnue'}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-slate-200 whitespace-nowrap flex items-center gap-1.5 mt-2">
                      <Server className="w-4 h-4 text-cyber-cyan flex-shrink-0" />
                      <span>{v.actifConcerne?.nom || 'N/A'}</span>
                    </td>
                    <td className="p-4 whitespace-nowrap font-mono">
                      <span className="text-white font-extrabold block">{v.actifConcerne?.adresseIP || 'N/A'}</span>
                      <span className="text-[10px] text-purple-400 font-bold">{v.actifConcerne?.departement || 'N/A'}</span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`badge-status ${getStatusBadge(v.statut)}`}>
                        {v.statut}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap text-slate-300 font-mono font-bold">
                      {v.responsable?.prenom ? `${v.responsable.prenom} ${v.responsable.nom}` : v.responsableNom || 'Non assigné'}
                    </td>
                    <td className="p-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => { setSelectedVuln(v); setIsDetailOpen(true); }}
                        className="p-2 rounded-lg bg-soc-surface hover:bg-cyber-cyan hover:text-soc-dark text-slate-300 transition-colors shadow"
                        title="Inspecter la fiche et le journal"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <VulnerabilityDetailModal
        isOpen={isDetailOpen}
        vuln={selectedVuln}
        onClose={() => setIsDetailOpen(false)}
        onRefresh={handleSearch}
      />
    </div>
  );
};

export default AdvancedSearch;
