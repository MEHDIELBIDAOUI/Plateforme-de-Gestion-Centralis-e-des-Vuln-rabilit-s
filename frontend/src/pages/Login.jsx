import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, AlertTriangle, ChevronRight, Terminal, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      await login(email, motDePasse);
      window.location.href = '/dashboard';
    } catch (err) {
      setErreur(err.message || 'Identifiants invalides. Veuillez réessayer.');
    } finally {
      setChargement(false);
    }
  };

  const setTestAccount = (mail, pwd) => {
    setEmail(mail);
    setMotDePasse(pwd);
    setErreur('');
  };

  return (
    <div className="min-h-screen bg-soc-dark flex items-center justify-center p-4 relative overflow-hidden bg-cyber-gradient">
      {/* Cercles luminescents de fond */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyber-cyan/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-cyber-purple/15 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyber-red/5 rounded-full blur-[180px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg bg-soc-card border border-soc-border rounded-2xl p-8 shadow-2xl backdrop-blur-xl relative z-10"
      >
        {/* En-tête */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyber-cyan via-blue-500 to-cyber-purple p-0.5 mx-auto mb-4 shadow-glow-cyan">
            <div className="w-full h-full bg-soc-dark rounded-[14px] flex items-center justify-center">
              <Shield className="w-8 h-8 text-cyber-cyan animate-pulse-glow" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">
            SOC DATA PROTECT DEFENSE
          </h2>
          <p className="text-xs text-cyber-cyan/80 uppercase font-mono tracking-widest font-bold mt-1">
            Plateforme Nationale de Cybersécurité (Maroc)
          </p>
        </div>

        {/* Message d'erreur */}
        {erreur && (
          <div className="mb-6 p-3 bg-cyber-red/10 border border-cyber-red/40 text-cyber-red text-xs rounded-xl flex items-center gap-3 animate-bounce">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold">{erreur}</span>
          </div>
        )}

        {/* Formulaire de connexion */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
              Adresse Email SOC
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@security.soc"
                className="input-soc pl-11 py-2.5 text-sm font-mono focus:border-cyber-cyan shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
              Mot de passe Cryptographique (JWT)
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder="••••••••••••"
                className="input-soc pl-11 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={chargement}
            className="w-full py-3.5 px-6 rounded-xl font-extrabold text-sm uppercase tracking-wider text-soc-dark bg-gradient-to-r from-cyber-cyan to-blue-400 hover:from-white hover:to-cyber-cyan shadow-glow-cyan transform transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {chargement ? (
              <span className="animate-pulse font-mono">Authentification JWT en cours...</span>
            ) : (
              <>
                <span>Connexion au SOC Maroc</span>
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Comptes de démonstration prêts à tester masqués */}

        <div className="mt-6 text-center text-[11px] font-mono text-slate-400">
          🔒 Architecture sécurisée par jetons JWT (RBAC 3 Niveaux) • Port 5000 / 5173
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
