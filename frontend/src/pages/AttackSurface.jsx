import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import {
  Globe,
  Wifi,
  ShieldAlert,
  Activity,
  Server,
  AlertTriangle,
  RefreshCw,
  Search,
  Lock,
  Radio
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { motion } from 'framer-motion';

const AttackSurface = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [surfaceData, setSurfaceData] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assets');
      if (res.data && res.data.success) {
        const rawAssets = res.data.assets || [];

        let totalOpenPorts = 0;
        let subdomains = 0; // Estimation for demo purposes
        const typeCounts = {};
        const portCounts = {};

        const formattedAssets = rawAssets.map((asset) => {
          const assetPorts = asset.ports || [];
          totalOpenPorts += assetPorts.length;
          
          if (asset.type === 'Serveur' || asset.type === 'Cloud') {
            subdomains += 1;
          }

          typeCounts[asset.type] = (typeCounts[asset.type] || 0) + 1;

          assetPorts.forEach(p => {
             const portName = `Port ${p.port} (${p.service || p.protocol || 'N/A'})`;
             portCounts[portName] = (portCounts[portName] || 0) + 1;
          });

          let risk = 'Low';
          if (asset.hasCritical) risk = 'Critical';
          else if (asset.vulnerabilitiesCount > 0) risk = 'High';
          else if (asset.statutCritique) risk = 'Medium';

          return {
            id: asset._id,
            type: asset.type,
            target: asset.hostname || asset.nom || asset.adresseIP,
            status: asset.statutCritique ? 'Critical' : 'Online',
            ports: assetPorts.map(p => p.port).join(', ') || 'N/A',
            risk: risk,
            ssl: 'N/A'
          };
        });

        const typeColors = ['#00F0FF', '#3B82F6', '#A855F7', '#FFD700', '#FF7B00', '#00E676', '#FF2E63'];
        const assetTypesChart = Object.keys(typeCounts).map((key, i) => ({
          name: key,
          value: typeCounts[key],
          color: typeColors[i % typeColors.length]
        }));

        const openPortsChart = Object.keys(portCounts)
          .map(key => ({ name: key, count: portCounts[key] }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        setSurfaceData({
          kpis: {
            totalExposed: rawAssets.length,
            openPorts: totalOpenPorts,
            sslExpiring: 0,
            subdomains: subdomains
          },
          charts: {
            assetTypes: assetTypesChart,
            openPorts: openPortsChart
          },
          assets: formattedAssets
        });
      }
    } catch (error) {
      console.error('Erreur chargement surface d\'attaque:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !surfaceData) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-cyber-cyan font-mono">
        <div className="w-12 h-12 border-4 border-cyber-cyan border-t-transparent rounded-full animate-spin shadow-glow-cyan"></div>
        <p className="animate-pulse font-bold tracking-widest text-sm">{t('attackSurface.loading')}</p>
      </div>
    );
  }

  const { kpis, charts, assets } = surfaceData || { kpis: {}, charts: {}, assets: [] };

  const kpiCards = [
    {
      title: t('attackSurface.kpi_exposed'),
      value: kpis?.totalExposed || 0,
      subText: t('attackSurface.kpi_exposed_sub'),
      icon: Globe,
      color: 'text-cyber-cyan border-cyber-cyan/40 bg-cyber-cyan/5 shadow-glow-cyan',
      iconBg: 'bg-cyber-cyan/20 text-cyber-cyan',
    },
    {
      title: t('attackSurface.kpi_ports'),
      value: kpis?.openPorts || 0,
      subText: t('attackSurface.kpi_ports_sub'),
      icon: Wifi,
      color: 'text-cyber-red border-cyber-red/50 bg-cyber-red/10 shadow-glow-red',
      iconBg: 'bg-cyber-red/20 text-cyber-red',
    },
    {
      title: t('attackSurface.kpi_ssl'),
      value: kpis?.sslExpiring || 0,
      subText: t('attackSurface.kpi_ssl_sub'),
      icon: Lock,
      color: 'text-amber-400 border-amber-500/40 bg-amber-500/5',
      iconBg: 'bg-amber-500/20 text-amber-400',
    },
    {
      title: t('attackSurface.kpi_subdomains'),
      value: kpis?.subdomains || 0,
      subText: t('attackSurface.kpi_subdomains_sub'),
      icon: Radio,
      color: 'text-purple-400 border-purple-500/40 bg-purple-500/5',
      iconBg: 'bg-purple-500/20 text-purple-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-cyber-cyan" />
            {t('attackSurface.title')}
          </h2>
          <p className="text-xs font-mono text-slate-300 mt-0.5">
            {t('attackSurface.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="btn-secondary text-xs px-3.5 py-2 font-mono"
            title="Relancer un scan de découverte"
          >
            <RefreshCw className={`w-4 h-4 text-cyber-cyan ${loading ? 'animate-spin' : ''}`} />
            <span>{t('attackSurface.refresh')}</span>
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

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 border-b border-soc-border pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
              <Server className="w-4 h-4 text-cyber-cyan" />
              {t('attackSurface.chart_types')}
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.assetTypes || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name} (${value})`}
                  labelLine={{ stroke: '#64748B', strokeWidth: 1 }}
                >
                  {(charts?.assetTypes || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0B0F19" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#131A29', borderColor: '#23304B', borderRadius: '12px', color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="bg-soc-card border border-soc-border p-6 rounded-2xl shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 border-b border-soc-border pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-cyber-red" />
              {t('attackSurface.chart_ports')}
            </h3>
          </div>
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.openPorts || []} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#23304B" opacity={0.4} horizontal={false} />
                <XAxis type="number" stroke="#A8B4D4" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#A8B4D4" fontSize={12} width={120} />
                <Tooltip
                  cursor={{ fill: 'rgba(0, 240, 255, 0.05)' }}
                  contentStyle={{ backgroundColor: '#131A29', borderColor: '#23304B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#00F0FF" name="Occurrences" radius={[0, 6, 6, 0]}>
                   {(charts?.openPorts || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 || index === 1 ? '#00F0FF' : index === 2 || index === 3 ? '#FF7B00' : '#FF2E63'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Assets Grid */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.3 }}
        className="bg-soc-card border border-soc-border rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="p-5 border-b border-soc-border flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
            <Search className="w-4 h-4 text-purple-400" />
            {t('attackSurface.table_title')}
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('attackSurface.table_search')}
              className="bg-soc-surface border border-soc-border text-white text-xs font-mono rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-cyber-cyan w-64 transition-colors"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-soc-surface/50 border-b border-soc-border">
                <th className="p-3 text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t('attackSurface.th_target')}</th>
                <th className="p-3 text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t('attackSurface.th_type')}</th>
                <th className="p-3 text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t('attackSurface.th_status')}</th>
                <th className="p-3 text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t('attackSurface.th_ports')}</th>
                <th className="p-3 text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t('attackSurface.th_ssl')}</th>
                <th className="p-3 text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider text-right">{t('attackSurface.th_risk')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border/50">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-soc-surface/30 transition-colors">
                  <td className="p-3">
                    <span className="font-mono text-xs text-white font-semibold">{asset.target}</span>
                  </td>
                  <td className="p-3">
                    <span className="text-xs text-slate-300">{asset.type}</span>
                  </td>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      {asset.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="font-mono text-xs text-slate-400">{asset.ports}</span>
                  </td>
                  <td className="p-3">
                    {asset.ssl === 'Valid' ? (
                      <span className="text-emerald-400 text-xs font-mono">Valid</span>
                    ) : asset.ssl === 'Expiring Soon' ? (
                      <span className="text-amber-400 text-xs font-mono font-bold flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Expiring</span>
                    ) : (
                      <span className="text-slate-500 text-xs font-mono">N/A</span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
                      asset.risk === 'Critical' ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/50 shadow-glow-red' :
                      asset.risk === 'High' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
                      asset.risk === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' :
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                    }`}>
                      {asset.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default AttackSurface;
