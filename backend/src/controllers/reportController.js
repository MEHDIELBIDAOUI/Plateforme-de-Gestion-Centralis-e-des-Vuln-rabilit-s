const Vulnerability = require('../models/Vulnerability');
const Asset = require('../models/Asset');

// @desc    Générer les données de rapport (Journalier, Hebdomadaire, Mensuel, Personnalisé) - Module 7
// @route   GET /api/reports
// @access  Private
const getReportData = async (req, res) => {
  try {
    const { periode, startDate, endDate, severite, departement } = req.query;

    let filter = {};

    // Calcul du filtre de date sur la date de découverte ou date de modification
    const now = new Date();
    let computedStart = null;

    if (periode === 'journalier') {
      computedStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (periode === 'hebdomadaire') {
      computedStart = new Date();
      computedStart.setDate(now.getDate() - 7);
    } else if (periode === 'mensuel') {
      computedStart = new Date();
      computedStart.setMonth(now.getMonth() - 1);
    } else if (periode === 'personnalise' && (startDate || endDate)) {
      if (startDate && endDate) {
        filter.dateDecouverte = { $gte: new Date(startDate), $lte: new Date(endDate) };
      }
    }

    if (computedStart && periode !== 'personnalise') {
      filter.dateDecouverte = { $gte: computedStart };
    }

    if (severite && severite !== 'Tous') {
      filter.severite = severite;
    }

    let vulns = await Vulnerability.find(filter)
      .populate('actifConcerne', 'nom adresseIP hostname type departement')
      .populate('responsable', 'nom prenom email role')
      .sort({ cvssScore: -1 });

    if (departement && departement !== 'Tous') {
      vulns = vulns.filter((v) => v.actifConcerne && v.actifConcerne.departement === departement);
    }

    // Statistiques résumées pour l'en-tête du rapport PDF/Excel
    const stats = {
      total: vulns.length,
      critique: vulns.filter((v) => v.severite === 'Critical').length,
      haute: vulns.filter((v) => v.severite === 'High').length,
      moyenne: vulns.filter((v) => v.severite === 'Medium').length,
      faible: vulns.filter((v) => v.severite === 'Low').length,
      ouvertes: vulns.filter((v) => v.statut !== 'Corrigé' && v.statut !== 'Fermé').length,
      corrigees: vulns.filter((v) => v.statut === 'Corrigé' || v.statut === 'Fermé').length,
    };

    res.status(200).json({
      success: true,
      periode: periode || 'Global',
      dateGeneration: new Date(),
      stats,
      data: vulns,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la génération des données de rapport', error: error.message });
  }
};

// @desc    Générer un rapport complet via POST /api/reports/generate (Module 7 Frontend)
// @route   POST /api/reports/generate
// @access  Private (Admin, Analyste)
const generateReport = async (req, res) => {
  try {
    const { typeRapport, filterSeverite, filterDepartement, dateDebut, dateFin } = req.body;

    let query = {};

    // Filtre Sévérité
    if (filterSeverite && filterSeverite !== 'Tous') {
      if (filterSeverite === 'Critical') {
        query.severite = 'Critical';
      } else if (filterSeverite === 'High') {
        query.severite = { $in: ['Critical', 'High'] };
      } else if (filterSeverite === 'Medium') {
        query.severite = { $in: ['Critical', 'High', 'Medium'] };
      } else {
        query.severite = filterSeverite;
      }
    }

    // Filtre par Date de création ou de découverte si personnalisé
    if (dateDebut && dateFin) {
      query.createdAt = { $gte: new Date(dateDebut), $lte: new Date(dateFin) };
    } else if (typeRapport === 'Journalier') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      query.createdAt = { $gte: startOfDay };
    } else if (typeRapport === 'Hebdomadaire') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query.createdAt = { $gte: weekAgo };
    } else if (typeRapport === 'Mensuel') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      query.createdAt = { $gte: monthAgo };
    }

    // Récupération et jointure avec les actifs et responsables
    let vulns = await Vulnerability.find(query)
      .populate('actifConcerne', 'nom adresseIP hostname type departement')
      .populate('responsable', 'nom prenom email role')
      .populate('scanOrigine', 'nom cible modeScan dateDebut statut')
      .sort({ cvssScore: -1 });

    // Si filtrage par département (lié à l'actif concerné)
    if (filterDepartement && filterDepartement !== 'Tous') {
      vulns = vulns.filter(v => v.actifConcerne && v.actifConcerne.departement === filterDepartement);
    }

    // Calcul des statistiques pour le tableau de bord des rapports et exports PDF/Excel
    const total = vulns.length;
    const critical = vulns.filter(v => v.severite === 'Critical').length;
    const high = vulns.filter(v => v.severite === 'High').length;
    const resolved = vulns.filter(v => v.statut === 'Corrigé' || v.statut === 'Fermé').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;

    res.status(200).json({
      success: true,
      report: {
        type: typeRapport || 'Global',
        summary: {
          total,
          critical,
          high,
          resolved,
          resolutionRate,
        },
        items: vulns,
      },
    });
  } catch (error) {
    console.error('Erreur generateReport:', error);
    res.status(500).json({ success: false, message: error.message || 'Erreur lors de la génération du rapport.' });
  }
};

module.exports = { getReportData, generateReport };
