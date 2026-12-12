import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import {
  ShieldAlert,
  Bug,
  Server,
  Users,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setStats(res.data);
      }
    } catch (error) {
      console.error('Erreur chargement stats SOC:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-cyber-cyan font-mono">
        <div className="w-12 h-12 border-4 border-cyber-cyan border-t-transparent rounded-full animate-spin shadow-glow-cyan"></div>
        <p className="animate-pulse font-bold tracking-widest text-sm">{t('dashboard.loading')}</p>
      </div>
    );
  }

  const { kpis, charts } = stats || { kpis: {}, charts: {} };

  const kpiCards = [
    {
      title: t('dashboard.kpi_total'),
      value: kpis?.totalVulnerabilities || 0,
      subText: t('dashboard.kpi_total_sub', { count: kpis?.openVulnerabilities || 0 }),
      icon: Bug,
      color: 'text-cyber-cyan border-cyber-cyan/40 bg-cyber-cyan/5 shadow-glow-cyan',
      iconBg: 'bg-cyber-cyan/20 text-cyber-cyan',
    },
    {
      title: t('dashboard.kpi_critical'),
      value: kpis?.criticalVulnerabilities || 0,
      subText: t('dashboard.kpi_critical_sub'),
      icon: ShieldAlert,
      color: 'text-cyber-red border-cyber-red/50 bg-cyber-red/10 shadow-glow-red animate-pulse',
      iconBg: 'bg-cyber-red/20 text-cyber-red',
    },
    {
      title: t('dashboard.kpi_assets'),
      value: kpis?.totalAssets || 0,
      subText: t('dashboard.kpi_assets_sub'),
      icon: Server,
      color: 'text-purple-400 border-purple-500/40 bg-purple-500/5',
      iconBg: 'bg-purple-500/20 text-purple-400',
    },
    {
      title: t('dashboard.kpi_closed'),
      value: kpis?.closedVulnerabilities || 0,
      subText: t('dashboard.kpi_closed_sub'),
      icon: CheckCircle2,
      color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/5',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête avec bouton Refresh */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-cyber-cyan" />
            {t('dashboard.title')}
          </h2>
          <p className="text-xs font-mono text-slate-300 mt-0.5">
            {t('dashboard.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {kpis?.slaBreachedCount > 0 && (
            <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-bold font-mono flex items-center gap-2 animate-bounce">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>{t('dashboard.slaBreach', { count: kpis?.slaBreachedCount })}</span>
            </div>
          )}
          <button
            onClick={fetchStats}
            disabled={loading}
            className="btn-secondary text-xs px-3.5 py-2 font-mono"
            title="Rafraîchir les statistiques"
          >
            <RefreshCw className={`w-4 h-4 text-cyber-cyan ${loading ? 'animate-spin' : ''}`} />
            <span>{t('dashboard.refresh')}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className={`rounded-2xl p-5 border backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 ${card.color}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold font-mono tracking-tight text-white mb-1">
                {card.value}
              </div>
              <p className="text-xs text-slate-400 font-medium">{card.subText}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Grid des Graphiques Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique 1 : Vulnérabilités par Sévérité */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 border-b border-soc-border pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyber-red animate-pulse"></span>
              {t('dashboard.chart_severity')}
            </h3>
            <span className="text-xs font-mono text-slate-300 font-semibold">{t('dashboard.chart_severity_sub')}</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.bySeverity || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name} (${value})`}
                  labelLine={{ stroke: '#64748B', strokeWidth: 1 }}
                >
                  {(charts?.bySeverity || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0B0F19" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#131A29', borderColor: '#23304B', borderRadius: '12px', color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-5 gap-2 pt-4 border-t border-soc-border text-center">
            {(charts?.bySeverity || []).map((s) => (
              <div key={s.name} className="p-2 rounded-lg bg-soc-surface border border-soc-border/60">
                <div className="w-2.5 h-2.5 rounded-full mx-auto mb-1" style={{ backgroundColor: s.color }}></div>
                <span className="block text-[10px] font-mono text-slate-300 uppercase font-semibold">{s.name}</span>
                <span className="text-xs font-extrabold font-mono text-white">{s.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Graphique 2 : Vulnérabilités par Département */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 border-b border-soc-border pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyber-cyan"></span>
              {t('dashboard.chart_dept')}
            </h3>
            <span className="text-xs font-mono text-slate-300 font-semibold">{t('dashboard.chart_dept_sub')}</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.byDepartment || []} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#23304B" opacity={0.5} />
                <XAxis dataKey="name" stroke="#A8B4D4" fontSize={11} interval={0} angle={-20} textAnchor="end" />
                <YAxis stroke="#A8B4D4" fontSize={11} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(0, 240, 255, 0.05)' }}
                  contentStyle={{ backgroundColor: '#131A29', borderColor: '#23304B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#E2E8F0' }} />
                <Bar dataKey="Critical" stackId="a" fill="#FF2E63" name={t('dashboard.critical')} radius={[0, 0, 0, 0]} />
                <Bar dataKey="High" stackId="a" fill="#FF7B00" name={t('dashboard.high')} />
                <Bar dataKey="Medium" stackId="a" fill="#FFD700" name={t('dashboard.medium')} />
                <Bar dataKey="Low" stackId="a" fill="#00E676" name={t('dashboard.low')} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Graphique 3 : Tendance Mensuelle */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 border-b border-soc-border pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              {t('dashboard.chart_trend')}
            </h3>
            <span className="text-xs font-mono text-slate-300 font-semibold">{t('dashboard.chart_trend_sub')}</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.byMonth || []} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E676" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00E676" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#23304B" opacity={0.5} />
                <XAxis dataKey="month" stroke="#A8B4D4" fontSize={11} />
                <YAxis stroke="#A8B4D4" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#131A29', borderColor: '#23304B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#E2E8F0' }} />
                <Area type="monotone" dataKey="Découvertes" name={t('dashboard.discovered')} stroke="#00F0FF" fillOpacity={1} fill="url(#cyanGrad)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="Corrigées" name={t('dashboard.resolved')} stroke="#00E676" fillOpacity={1} fill="url(#greenGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Graphique 4 : Répartition par Type d'Actif */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 border-b border-soc-border pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              {t('dashboard.chart_asset_types')}
            </h3>
            <span className="text-xs font-mono text-slate-300 font-semibold">{t('dashboard.chart_asset_types_sub')}</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.byAssetType || []} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#23304B" opacity={0.4} horizontal={false} />
                <XAxis type="number" stroke="#A8B4D4" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#A8B4D4" fontSize={12} width={110} />
                <Tooltip
                  cursor={{ fill: 'rgba(0, 230, 118, 0.05)' }}
                  contentStyle={{ backgroundColor: '#131A29', borderColor: '#23304B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#3B82F6" name="Nombre de failles" radius={[0, 6, 6, 0]}>
                  {(charts?.byAssetType || []).map((entry, index) => {
                    const colors = ['#00F0FF', '#3B82F6', '#A855F7', '#FFD700', '#FF7B00', '#00E676'];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Section Pied d'information SOC */}
      <div className="bg-soc-surface border border-soc-border rounded-xl p-4 flex items-center justify-between text-xs text-slate-400 font-mono">
        <div>{t('dashboard.footer_note')}</div>
        <div className="text-cyber-cyan font-bold">{t('dashboard.footer_system')}</div>
      </div>
    </div>
  );
};

export default Dashboard;
