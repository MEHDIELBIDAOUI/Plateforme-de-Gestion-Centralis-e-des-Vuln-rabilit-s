import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Calendar, Target, Globe, Server, Info, Loader2, Radar, Network, ShieldAlert, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

const NewScanModal = ({ isOpen, onClose, onScanCreated }) => {
  const [formData, setFormData] = useState({
    nom: '',
    type: 'Adresse IP',
    modeScan: 'Vulnerability Scan',
    cible: '',
    planifierPour: '',
    isScheduled: false,
    autorisationConfirmee: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const targetTypes = [
    { id: 'Adresse IP', icon: Globe, desc: 'Scanner une adresse IPv4 spécifique.' },
    { id: 'Réseau', icon: Search, desc: 'Scanner une plage CIDR (ex: 192.168.1.0/24).' },
    { id: 'Hostname', icon: Server, desc: 'Scanner un nom de domaine ou FQDN.' },
    { id: 'Actifs', icon: Target, desc: 'Scanner les actifs répertoriés.' },
  ];

  const scanModes = [
    { id: 'Discovery', icon: Radar, desc: 'Découverte des hôtes actifs (Nmap -sn).' },
    { id: 'Ports', icon: Network, desc: 'Découverte des ports et services (Nmap -sV).' },
    { id: 'Vulnerability Scan', icon: ShieldAlert, desc: 'Analyse de vulnérabilités (Nmap vuln / OpenVAS).' },
  ];

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = { ...formData };
      if (!payload.isScheduled) {
        delete payload.planifierPour;
        delete payload.isScheduled;
      }

      const res = await api.post('/scans', payload);

      if (res.data.success) {
        onScanCreated(res.data.data);
        onClose();
        setFormData({
          nom: '',
          type: 'Adresse IP',
          modeScan: 'Vulnerability Scan',
          cible: '',
          planifierPour: '',
          isScheduled: false,
          autorisationConfirmee: false,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'initialisation du scan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-soc-card border border-soc-border shadow-2xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="px-6 py-4 border-b border-soc-border bg-soc-surface flex items-center justify-between shrink-0">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 font-mono">
              <Target className="w-5 h-5 text-cyber-cyan" />
              NOUVEAU SCAN
            </h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-soc-dark transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto">
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-cyber-red/10 border border-cyber-red/50 text-cyber-red text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-2">Nom du scan *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  placeholder="Ex: Scan vuln prod-db-01"
                  className="w-full bg-soc-dark border border-soc-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-3">Type de scan *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {scanModes.map((mode) => {
                    const Icon = mode.icon;
                    const isSelected = formData.modeScan === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, modeScan: mode.id })}
                        className={`flex flex-col items-start gap-2 p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-cyber-cyan/10 border-cyber-cyan shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                            : 'bg-soc-dark border-soc-border hover:border-slate-600'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-cyber-cyan' : 'text-slate-400'}`} />
                        <div className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>{mode.id}</div>
                        <div className="text-xs text-slate-400">{mode.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-3">Type de cible *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {targetTypes.map((type) => {
                    const Icon = type.icon;
                    const isSelected = formData.type === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, type: type.id })}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-cyber-cyan/10 border-cyber-cyan'
                            : 'bg-soc-dark border-soc-border hover:border-slate-600'
                        }`}
                      >
                        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${isSelected ? 'text-cyber-cyan' : 'text-slate-400'}`} />
                        <div>
                          <div className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>{type.id}</div>
                          <div className="text-xs text-slate-400 mt-1">{type.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-2 flex items-center justify-between">
                  <span>IP / Hostname / Cible *</span>
                  {formData.type === 'Actifs' && (
                    <span className="text-slate-500 text-[10px] normal-case font-sans flex items-center gap-1">
                      <Info className="w-3 h-3" /> Laissez vide pour tous les actifs
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  name="cible"
                  value={formData.cible}
                  onChange={handleChange}
                  required={formData.type !== 'Actifs'}
                  placeholder={
                    formData.type === 'Adresse IP' ? 'Ex: 192.168.1.20' :
                    formData.type === 'Réseau' ? 'Ex: 10.0.0.0/24' :
                    formData.type === 'Hostname' ? 'Ex: srv-web-01.local' : 'Optionnel'
                  }
                  className="w-full bg-soc-dark border border-soc-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan transition-colors"
                />
              </div>

              <div className="p-4 rounded-xl bg-amber-400/5 border border-amber-400/30">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="autorisationConfirmee"
                    checked={formData.autorisationConfirmee}
                    onChange={handleChange}
                    required
                    className="mt-1 w-4 h-4 rounded border-soc-border bg-soc-dark text-cyber-cyan focus:ring-cyber-cyan"
                  />
                  <span className="text-sm text-slate-300">
                    <AlertTriangle className="w-4 h-4 text-amber-400 inline mr-1.5 -mt-0.5" />
                    Je confirme disposer de l&apos;autorisation légale et organisationnelle pour scanner cette cible.
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-soc-border">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative flex items-center">
                    <input type="checkbox" name="isScheduled" checked={formData.isScheduled} onChange={handleChange} className="sr-only" />
                    <div className={`w-10 h-5 rounded-full transition-colors ${formData.isScheduled ? 'bg-cyber-cyan' : 'bg-slate-700'}`}>
                      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-transform ${formData.isScheduled ? 'left-6' : 'left-1'}`} />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-200 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Planifier ce scan
                  </span>
                </label>

                {formData.isScheduled && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4">
                    <input
                      type="datetime-local"
                      name="planifierPour"
                      value={formData.planifierPour}
                      onChange={handleChange}
                      required={formData.isScheduled}
                      className="w-full bg-soc-dark border border-soc-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan transition-colors"
                    />
                  </motion.div>
                )}
              </div>

              <div className="pt-6 border-t border-soc-border flex items-center justify-end gap-3">
                <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-soc-surface transition-colors" disabled={loading}>
                  Annuler
                </button>
                <button type="submit" disabled={loading || !formData.autorisationConfirmee} className="btn-primary flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold tracking-wide disabled:opacity-50">
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      INITIALISATION...
                    </>
                  ) : (
                    <>
                      <Target className="w-4 h-4" />
                      {formData.isScheduled ? 'PLANIFIER LE SCAN' : 'LANCER LE SCAN'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default NewScanModal;
