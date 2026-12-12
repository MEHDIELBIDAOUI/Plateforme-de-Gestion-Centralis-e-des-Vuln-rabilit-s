import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, Shield, Sliders, Moon, Check, AlertTriangle, Terminal, Save, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const Settings = () => {
  const { isAdmin } = useAuth();
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const res = await api.get('/settings');
        if (res.data.success) {
          setSettings(res.data.settings || {});
        }
      } catch (e) {
        console.error("Erreur chargement paramètres:", e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      const res = await api.put('/settings', settings);
      if (res.data.success) {
        setSuccessMsg("Paramètres du SOC sauvegardés et pris en compte !");
        setTimeout(() => setSuccessMsg(''), 5000);
      }
    } catch (error) {
      alert("Erreur lors de la sauvegarde : " + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
          <SettingsIcon className="w-6 h-6 text-cyber-cyan animate-spin-slow" />
          PARAMÈTRES DE LA PLATEFORME SOC & POLITIQUES SLA (MODULE 10)
        </h2>
        <p className="text-xs font-mono text-slate-400 mt-0.5">
          Configuration des délais de correction maximaux (SLA) selon les scores CVSS et personnalisation de l'interface
        </p>
      </div>

      {successMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold text-sm rounded-xl flex items-center gap-2 shadow-glow-green">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </motion.div>
      )}

      {loading ? (
        <div className="p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold">
          ⚡ CHARGEMENT DU FICHIER DE CONFIGURATION GLOBALE SOC...
        </div>
      ) : (
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section 1 : Politique SLA de Correction */}
          <div className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl space-y-5">
            <div className="flex items-center gap-2.5 border-b border-soc-border pb-3">
              <Shield className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white">
                Politique SLA (Délais Max de Correction)
              </h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Ces seuils déclenchent automatiquement des alertes de défaillance SLA dans le tableau de bord en cas de dépassement.
            </p>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="block font-bold text-cyber-red uppercase mb-1 flex items-center justify-between">
                  <span>Sévérité CRITIQUE (CVSS 9.0 - 10) :</span>
                  <span className="text-slate-400">Jours</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  disabled={!isAdmin}
                  value={settings.slaCriticalDays || 3}
                  onChange={(e) => setSettings({ ...settings, slaCriticalDays: Number(e.target.value) })}
                  className="input-soc font-extrabold text-cyber-red text-sm py-2 bg-soc-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-cyber-orange uppercase mb-1 flex items-center justify-between">
                  <span>Sévérité HAUTE / HIGH (CVSS 7.0 - 8.9) :</span>
                  <span className="text-slate-400">Jours</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  disabled={!isAdmin}
                  value={settings.slaHighDays || 7}
                  onChange={(e) => setSettings({ ...settings, slaHighDays: Number(e.target.value) })}
                  className="input-soc font-extrabold text-cyber-orange text-sm py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-yellow-400 uppercase mb-1 flex items-center justify-between">
                  <span>Sévérité MOYENNE / MEDIUM (CVSS 4.0 - 6.9) :</span>
                  <span className="text-slate-400">Jours</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  disabled={!isAdmin}
                  value={settings.slaMediumDays || 30}
                  onChange={(e) => setSettings({ ...settings, slaMediumDays: Number(e.target.value) })}
                  className="input-soc font-extrabold text-yellow-400 text-sm py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-emerald-400 uppercase mb-1 flex items-center justify-between">
                  <span>Sévérité FAIBLE / LOW (CVSS &lt; 4.0) :</span>
                  <span className="text-slate-400">Jours</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  disabled={!isAdmin}
                  value={settings.slaLowDays || 90}
                  onChange={(e) => setSettings({ ...settings, slaLowDays: Number(e.target.value) })}
                  className="input-soc font-extrabold text-emerald-400 text-sm py-2"
                />
              </div>
            </div>
          </div>

          {/* Section 2 : Interface et Notifications */}
          <div className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-soc-border pb-3">
                <Sliders className="w-5 h-5 text-cyber-cyan" />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white">
                  Préférences Interface & Sécurité
                </h3>
              </div>

              <div className="p-4 rounded-xl bg-soc-surface border border-soc-border flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Moon className="w-4 h-4 text-cyber-cyan animate-pulse" />
                    Thème Cyber SOC (Dark Mode)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 font-sans">
                    Interface optimisée en contraste sombre pour les analystes opérant en continu 24/7 en salle de supervision (SOC).
                  </p>
                </div>
                <span className="text-[11px] font-mono font-extrabold px-3 py-1 rounded-full bg-cyber-cyan/20 border border-cyber-cyan text-cyber-cyan">
                  ACTIF PAR DÉFAUT
                </span>
              </div>

              <div className="p-4 rounded-xl bg-soc-surface border border-soc-border font-mono text-xs text-slate-300 space-y-2">
                <div className="text-white font-bold flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-purple-400" />
                  <span>Renseignements RBAC :</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[11px] font-sans">
                  <li><strong>Administrateur :</strong> Modifie les SLA, gère les utilisateurs et configure l'instance.</li>
                  <li><strong>Analyste Sécurité :</strong> Déclare et analyse les failles, génère les rapports PDF/Excel.</li>
                  <li><strong>Technicien :</strong> Modifie l'état d'avancement (En cours, Corrigé) et joint des rapports techniques de remédiation.</li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-soc-border flex items-center justify-between">
              {!isAdmin ? (
                <div className="text-[11px] font-mono text-amber-400 flex items-center gap-1.5 font-bold">
                  <Lock className="w-4 h-4" /> Mode Lecture seule (Réservé aux Administrateurs)
                </div>
              ) : (
                <div className="text-[11px] font-mono text-slate-400">
                  Modifications immédiatement applicables aux scans de sécurité.
                </div>
              )}
              
              {isAdmin && (
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-cyan px-8 py-3 font-mono font-extrabold text-xs uppercase tracking-wider shadow-glow-cyan flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Enregistrement...' : 'Sauvegarder les Paramètres'}
                </button>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default Settings;
