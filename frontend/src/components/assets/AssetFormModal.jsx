import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { X, Server, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AssetFormModal = ({ isOpen, onClose, onSuccess, assetToEdit, assigneesList }) => {
  const [nom, setNom] = useState('');
  const [adresseIP, setAdresseIP] = useState('');
  const [hostname, setHostname] = useState('');
  const [type, setType] = useState('Serveur');
  const [systemeExploitation, setSystemeExploitation] = useState('');
  const [version, setVersion] = useState('');
  const [departement, setDepartement] = useState('IT');
  const [responsable, setResponsable] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (assetToEdit) {
      setNom(assetToEdit.nom || '');
      setAdresseIP(assetToEdit.adresseIP || '');
      setHostname(assetToEdit.hostname || '');
      setType(assetToEdit.type || 'Serveur');
      setSystemeExploitation(assetToEdit.systemeExploitation || '');
      setVersion(assetToEdit.version || '1.0');
      setDepartement(assetToEdit.departement || 'IT');
      setResponsable(assetToEdit.responsable?._id || assetToEdit.responsable || '');
    } else {
      setNom('');
      setAdresseIP('');
      setHostname('');
      setType('Serveur');
      setSystemeExploitation('Linux Debian 12');
      setVersion('12.0');
      setDepartement('Production');
      setResponsable('');
    }
    setErreur('');
  }, [assetToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setLoading(true);

    try {
      let respNom = 'Non affecté';
      if (responsable) {
        const sel = assigneesList.find(u => u._id === responsable);
        if (sel) respNom = `${sel.prenom} ${sel.nom}`;
      }

      const payload = {
        nom,
        adresseIP,
        hostname,
        type,
        systemeExploitation,
        version,
        departement,
        responsable: responsable || null,
        responsableNom: respNom,
      };

      if (assetToEdit) {
        await api.put(`/assets/${assetToEdit._id}`, payload);
      } else {
        await api.post('/assets', payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setErreur(err.response?.data?.message || err.message || "Erreur d'enregistrement.");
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
          className="bg-soc-card border border-soc-border rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl my-auto"
        >
          <div className="p-5 bg-soc-surface border-b border-soc-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Server className="w-5 h-5 text-cyber-cyan" />
              <h3 className="text-base font-extrabold text-white uppercase font-mono">
                {assetToEdit ? "Modifier l'Actif Informatique" : "Enregistrer un Nouvel Actif"}
              </h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            {erreur && (
              <div className="p-3 bg-cyber-red/10 border border-cyber-red/40 text-cyber-red rounded-lg flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{erreur}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Nom de l'actif *</label>
                <input type="text" required value={nom} onChange={(e) => setNom(e.target.value)} placeholder="SRV-WEB-PROD02" className="input-soc text-sm font-bold font-mono" />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Adresse IP *</label>
                <input type="text" required value={adresseIP} onChange={(e) => setAdresseIP(e.target.value)} placeholder="192.168.10.30" className="input-soc font-mono text-cyber-cyan font-bold" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Hostname (FQDN) *</label>
                <input type="text" required value={hostname} onChange={(e) => setHostname(e.target.value)} placeholder="srv2.corp.local" className="input-soc font-mono" />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Type d'équipement *</label>
                <select required value={type} onChange={(e) => setType(e.target.value)} className="input-soc font-mono font-semibold text-white">
                  <option value="Serveur">Serveur</option>
                  <option value="Routeur">Routeur</option>
                  <option value="Firewall">Firewall</option>
                  <option value="Poste de travail">Poste de travail</option>
                  <option value="Base de données">Base de données</option>
                  <option value="Cloud">Cloud / Conteneur</option>
                  <option value="Autre">Autre équipement</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Système d'Exploitation *</label>
                <input type="text" required value={systemeExploitation} onChange={(e) => setSystemeExploitation(e.target.value)} placeholder="Windows Server 2022 / RHEL 9" className="input-soc font-mono" />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Version / Build *</label>
                <input type="text" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="v2.1" className="input-soc font-mono" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Département *</label>
                <select value={departement} onChange={(e) => setDepartement(e.target.value)} className="input-soc font-mono font-semibold">
                  <option value="IT">IT & Infrastructure</option>
                  <option value="Production">Production & Web</option>
                  <option value="Finance">Finance & Comptabilité</option>
                  <option value="RH">Ressources Humaines (RH)</option>
                  <option value="R&D">R&D & Innovation</option>
                  <option value="Direction Cybersécurité">Direction Cybersécurité</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1 font-mono">Administrateur Responsable</label>
                <select value={responsable} onChange={(e) => setResponsable(e.target.value)} className="input-soc font-mono text-xs">
                  <option value="">-- Non assigné --</option>
                  {(assigneesList || []).map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.prenom} {u.nom} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-soc-border flex justify-end gap-3">
              <button type="button" onClick={onClose} className="btn-secondary px-5 py-2 font-mono font-bold uppercase">
                Annuler
              </button>
              <button type="submit" disabled={loading} className="btn-cyan px-6 py-2 font-mono font-extrabold uppercase tracking-wider">
                {loading ? 'Enregistrement...' : assetToEdit ? 'Mettre à jour l\'actif' : 'Intégrer à l\'inventaire'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AssetFormModal;
