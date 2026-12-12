const Vulnerability = require('../models/Vulnerability');
const Asset = require('../models/Asset');
const User = require('../models/User');

// @desc    Obtenir les KPI et les données des graphiques Recharts pour le Tableau de bord (Module 6)
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const allVulns = await Vulnerability.find().populate('actifConcerne', 'type departement nom');
    const totalAssets = await Asset.countDocuments();
    const totalUsers = await User.countDocuments();

    // KPI de base demandés
    const totalVulnerabilities = allVulns.length;
    const criticalVulnerabilities = allVulns.filter((v) => v.severite === 'Critical' && v.statut !== 'Corrigé' && v.statut !== 'Fermé').length;
    const closedVulnerabilities = allVulns.filter((v) => v.statut === 'Corrigé' || v.statut === 'Fermé').length;
    const openVulnerabilities = allVulns.filter((v) => v.statut !== 'Corrigé' && v.statut !== 'Fermé' && v.statut !== 'Ignoré').length;

    // SLA Dépassés : date limite dépassée et statut non corrigé/fermé
    const now = new Date();
    const slaBreachedCount = allVulns.filter((v) => {
      const isClosed = v.statut === 'Corrigé' || v.statut === 'Fermé';
      return !isClosed && new Date(v.dateLimite) < now;
    }).length;

    // Graphique 1 : Vulnérabilités par Sévérité (Recharts Pie/Donut Chart)
    const severityCounts = { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
    allVulns.forEach((v) => {
      if (v.statut !== 'Corrigé' && v.statut !== 'Fermé') {
        severityCounts[v.severite] = (severityCounts[v.severite] || 0) + 1;
      }
    });
    const bySeverity = [
      { name: 'Critical', value: severityCounts['Critical'], color: '#FF2E63' },
      { name: 'High', value: severityCounts['High'], color: '#FF7B00' },
      { name: 'Medium', value: severityCounts['Medium'], color: '#FFD700' },
      { name: 'Low', value: severityCounts['Low'], color: '#00E676' },
      { name: 'Info', value: severityCounts['Info'], color: '#00F0FF' },
    ];

    // Graphique 2 : Vulnérabilités par Département
    const deptMap = {};
    allVulns.forEach((v) => {
      if (v.statut !== 'Corrigé' && v.statut !== 'Fermé') {
        const dept = (v.actifConcerne && v.actifConcerne.departement) || 'Général';
        if (!deptMap[dept]) {
          deptMap[dept] = { name: dept, Critical: 0, High: 0, Medium: 0, Low: 0, Total: 0 };
        }
        deptMap[dept].Total += 1;
        deptMap[dept][v.severite] = (deptMap[dept][v.severite] || 0) + 1;
      }
    });
    const byDepartment = Object.values(deptMap);

    // Graphique 3 : Vulnérabilités par Mois (Tendance chronologique sur les 6 derniers mois)
    const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const monthlyTrendMap = {};
    allVulns.forEach((v) => {
      const d = new Date(v.dateDecouverte || v.createdAt);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (!monthlyTrendMap[key]) {
        monthlyTrendMap[key] = { month: key, Découvertes: 0, Corrigées: 0, timestamp: new Date(d.getFullYear(), d.getMonth(), 1).getTime() };
      }
      monthlyTrendMap[key].Découvertes += 1;
      if (v.statut === 'Corrigé' || v.statut === 'Fermé') {
        monthlyTrendMap[key].Corrigées += 1;
      }
    });
    const byMonth = Object.values(monthlyTrendMap)
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-6);

    // Graphique 4 : Vulnérabilités par Type d'Actif (Serveur, Firewall, Base de données, etc.)
    const typeMap = {};
    allVulns.forEach((v) => {
      const type = (v.actifConcerne && v.actifConcerne.type) || 'Autre';
      typeMap[type] = (typeMap[type] || 0) + 1;
    });
    const byAssetType = Object.keys(typeMap).map((type) => ({
      name: type,
      count: typeMap[type],
    }));

    res.status(200).json({
      success: true,
      kpis: {
        totalVulnerabilities,
        criticalVulnerabilities,
        totalAssets,
        totalUsers,
        closedVulnerabilities,
        openVulnerabilities,
        slaBreachedCount,
      },
      charts: {
        bySeverity,
        byDepartment,
        byMonth,
        byAssetType,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du calcul des statistiques SOC', error: error.message });
  }
};

module.exports = { getDashboardStats };
