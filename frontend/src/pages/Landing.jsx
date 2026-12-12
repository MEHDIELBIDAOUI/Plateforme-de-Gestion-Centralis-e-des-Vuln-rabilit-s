import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Target, Activity, Lock, ChevronRight, Server, Zap, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -5, scale: 1.02 }}
    className="bg-soc-card/60 backdrop-blur-md border border-soc-border hover:border-cyber-cyan/50 p-6 rounded-2xl transition-all shadow-lg hover:shadow-[0_0_30px_rgba(0,240,255,0.15)] group"
  >
    <div className="w-12 h-12 rounded-xl bg-soc-dark border border-soc-border flex items-center justify-center mb-6 group-hover:bg-cyber-cyan/10 transition-colors">
      <Icon className="w-6 h-6 text-cyber-cyan group-hover:scale-110 transition-transform duration-300" />
    </div>
    <h3 className="text-lg font-bold text-white mb-2 font-mono uppercase tracking-wide">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleCTA = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-soc-dark text-soc-text selection:bg-cyber-cyan/30 overflow-hidden font-sans relative">
      
      {/* Background Effects */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyber-cyan/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] right-[-10%] w-[30%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-cyber-red/10 blur-[120px] rounded-full mix-blend-screen" />
        
        {/* Grid Pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik02MCAwaC0xdjYwaDFWME0wIDU5aDYwdjFIMFY1OXoiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiIGZpbGwtcnVsZT0iZXZlbm9kZCIvPgo8L3N2Zz4=')] opacity-30" />
      </div>

      {/* Navbar (Public) */}
      <nav className="relative z-20 border-b border-white/5 bg-soc-dark/50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-xl flex items-center justify-center shadow-glow-cyan relative overflow-hidden group">
               <div className="absolute inset-0 bg-cyber-cyan/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
               <Shield className="w-5 h-5 text-cyber-cyan relative z-10" />
            </div>
            <span className="font-extrabold text-white text-xl tracking-wider font-mono">SOC<span className="text-cyber-cyan">.Platform</span></span>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <button 
              onClick={handleCTA}
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-all hover:scale-105 active:scale-95"
            >
              {isAuthenticated ? 'Aller au Dashboard' : 'Se Connecter'}
            </button>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10">
        <div className="max-w-7xl mx-auto px-6 pt-24 pb-32">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-xs font-bold font-mono tracking-widest uppercase mb-8 shadow-glow-cyan"
            >
              <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-ping"></span>
              Plateforme Nouvelle Génération
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8"
            >
              Centralisez votre <br className="hidden md:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan via-purple-400 to-cyber-cyan animate-gradient-x">Sécurité Opérationnelle</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl leading-relaxed"
            >
              Détectez, analysez et corrigez les vulnérabilités de votre infrastructure en temps réel. Un centre de contrôle unifié pour votre équipe SOC.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
            >
              <button 
                onClick={handleCTA}
                className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-bold bg-cyber-cyan text-black hover:bg-cyan-400 transition-all shadow-[0_0_40px_rgba(0,240,255,0.4)] hover:shadow-[0_0_60px_rgba(0,240,255,0.6)] flex items-center justify-center gap-2 hover:scale-105"
              >
                {isAuthenticated ? 'Ouvrir le Centre de Contrôle' : 'Démarrer l\'Analyse'}
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-bold bg-soc-surface border border-soc-border text-white hover:bg-soc-card hover:border-slate-500 transition-all flex items-center justify-center gap-2"
                onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}
              >
                Découvrir les fonctionnalités
              </button>
            </motion.div>
          </div>
        </div>

        {/* Features Section */}
        <div className="border-t border-white/5 bg-soc-dark/80 relative">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyber-cyan/50 to-transparent"></div>
          <div className="max-w-7xl mx-auto px-6 py-32">
            
            <div className="text-center mb-20">
              <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 font-mono">ARSENAL DE DÉFENSE</h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg">
                Notre plateforme intègre les outils les plus avancés pour garantir une visibilité totale sur votre surface d'attaque.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FeatureCard 
                icon={Target}
                title="Scanners de Vulnérabilités"
                description="Lancez des analyses réseau approfondies (Nmap, OpenVAS) directement depuis la plateforme avec un suivi en temps réel."
                delay={0.1}
              />
              <FeatureCard 
                icon={Activity}
                title="Télémétrie 24/7"
                description="Tableaux de bord dynamiques offrant une vision claire des métriques de sécurité (CVSS, SLAs, exposition)."
                delay={0.2}
              />
              <FeatureCard 
                icon={Server}
                title="Gestion des Actifs"
                description="Cartographiez automatiquement vos serveurs, postes et équipements réseau pour une surveillance ciblée."
                delay={0.3}
              />
              <FeatureCard 
                icon={Lock}
                title="Gestion des Accès"
                description="Contrôle d'accès basé sur les rôles (RBAC) garantissant que seuls les analystes autorisés agissent."
                delay={0.4}
              />
              <FeatureCard 
                icon={Database}
                title="Journalisation Immuable"
                description="Tracer chaque action, chaque scan et chaque résolution dans un journal d'audit infalsifiable."
                delay={0.5}
              />
              <FeatureCard 
                icon={Zap}
                title="Alerting Réactif"
                description="Notification immédiate en cas de découverte d'une faille critique (Sévérité CVSS > 9.0)."
                delay={0.6}
              />
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 py-12 relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-slate-500" />
            <span className="font-mono text-slate-400 text-sm font-bold">SOC.Platform © {new Date().getFullYear()}</span>
          </div>
          <div className="text-slate-500 text-sm">
            Projet de Gestion Centralisée des Vulnérabilités - Architecture Moderne
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Landing;
