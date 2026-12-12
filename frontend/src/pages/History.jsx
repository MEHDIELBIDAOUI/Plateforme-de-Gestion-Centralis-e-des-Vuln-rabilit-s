import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { History as HistoryIcon, Search, Filter, ShieldCheck, Bug, Edit3, MessageSquare, PlusCircle, Trash, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('Tous');
  const [search, setSearch] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/histories', { params: { search } });
      if (res.data.success) {
        let fetchedHistories = res.data.histories || [];
        if (filterAction !== 'Tous') {
          if (filterAction === 'Création de vulnérabilité') {
            fetchedHistories = fetchedHistories.filter(h => h.action === 'Création' && h.typeEntite === 'Vulnerability');
          } else if (filterAction === 'Modification de statut') {
            fetchedHistories = fetchedHistories.filter(h => h.action === 'Changement Statut' || h.champModifie === 'statut');
          } else if (filterAction === 'Nouveau commentaire') {
            fetchedHistories = fetchedHistories.filter(h => h.action === 'Commentaire');
          }
        }
        setHistory(fetchedHistories);
      }
    } catch (error) {
      console.error("Erreur chargement journal d'audit:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [filterAction]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const getActionIcon = (action) => {
    const act = action || '';
    if (act.includes('Création')) return <PlusCircle className="w-5 h-5 text-emerald-400" />;
    if (act.includes('Modification') || act.includes('Changement Statut')) return <Edit3 className="w-5 h-5 text-cyber-cyan" />;
    if (act.includes('Commentaire')) return <MessageSquare className="w-5 h-5 text-purple-400" />;
    if (act.includes('Suppression')) return <Trash className="w-5 h-5 text-cyber-red" />;
    return <ShieldCheck className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <HistoryIcon className="w-6 h-6 text-emerald-400 animate-pulse" />
            JOURNAL D'AUDIT & TRAÇABILITÉ DES INTERVENTIONS ({history.length})
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Enregistrement horodaté inaltérable de tous les changements (statuts, commentaires, patchs)
          </p>
        </div>

        <button onClick={fetchHistory} className="btn-secondary px-4 py-2.5 text-xs font-mono flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 text-cyber-cyan ${loading ? 'animate-spin' : ''}`} />
          <span>Rafraîchir le journal</span>
        </button>
      </div>

      {/* Recherche & Filtre */}
      <div className="bg-soc-card border border-soc-border p-4 rounded-xl shadow-md flex flex-col lg:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="w-full lg:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par Vulnérabilité, Auteur ou Détails..."
            className="input-soc pl-10 text-xs font-mono"
          />
        </form>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-bold font-mono">
            <Filter className="w-3.5 h-3.5 text-cyber-cyan" /> Type d'opération :
          </div>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="input-soc text-xs font-mono py-1.5 px-3 w-auto bg-soc-surface border-slate-700 font-semibold text-emerald-400"
          >
            <option value="Tous">Toutes les actions</option>
            <option value="Création de vulnérabilité">Créations de vulnérabilité</option>
            <option value="Modification de statut">Modifications de statut / SLA</option>
            <option value="Nouveau commentaire">Commentaires techniciens</option>
          </select>
        </div>
      </div>

      {/* Timeline des Logs d'Audit */}
      <div className="bg-soc-card border border-soc-border rounded-2xl p-6 shadow-xl relative">
        {loading && history.length === 0 ? (
          <div className="p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold">
            ⚡ LECTURE DES JOURNAUX D'AUDIT HORODATÉS...
          </div>
        ) : history.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-mono">
            Aucun événement d'audit ne correspond à vos critères.
          </div>
        ) : (
          <div className="relative border-l-2 border-soc-border ml-4 md:ml-8 space-y-8 py-2">
            {history.map((item, index) => (
              <motion.div
                key={item._id || index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="relative pl-6 md:pl-8 group"
              >
                {/* Point sur la timeline */}
                <div className="absolute -left-[17px] top-1 w-8 h-8 rounded-full bg-soc-dark border-2 border-soc-border flex items-center justify-center group-hover:border-cyber-cyan transition-colors shadow-lg">
                  {getActionIcon(item.action)}
                </div>

                {/* Contenu du Log */}
                <div className="bg-soc-surface/70 border border-soc-border rounded-xl p-4 shadow-md transition-all hover:border-slate-500">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-white font-mono uppercase bg-soc-dark px-2.5 py-1 rounded border border-soc-border">
                        {item.action || 'ACTION'}
                      </span>
                      <span className="text-xs text-cyber-cyan font-bold">
                        Cible : {item.entiteNom || 'Entité archivée'} ({item.typeEntite || 'Inconnu'})
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
                      🕒 {new Date(item.createdAt || item.dateModification || new Date()).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })} à {new Date(item.createdAt || item.dateModification || new Date()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 font-sans leading-relaxed mt-1 bg-soc-dark/40 p-2.5 rounded-lg border border-soc-border/50">
                    {item.champModifie !== 'Multiples' && item.champModifie !== 'N/A'
                      ? `Modification de ${item.champModifie} : ${item.ancienneValeur} ➔ ${item.nouvelleValeur}`
                      : 'Mise à jour ou action enregistrée par le système.'}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-soc-border/40">
                    <span className="flex items-center gap-1.5 font-bold text-white">
                      👤 Auteur : {item.auteur?.prenom ? `${item.auteur.prenom} ${item.auteur.nom}` : item.auteurNom || 'Système SOC'}
                    </span>
                    <span className="text-purple-400 font-semibold">
                      [{item.auteur?.role || item.auteurRole || 'Analyste'}]
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
