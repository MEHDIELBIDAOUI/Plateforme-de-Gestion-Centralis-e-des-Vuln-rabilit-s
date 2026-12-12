import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FileSpreadsheet, Download, FileText, Calendar, Filter, BarChart2, Check, Lock, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

const Reports = () => {
  const { isAnalyst, user: currentUser } = useAuth();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Critères du rapport
  const [typeRapport, setTypeRapport] = useState('Mensuel');
  const [filterSeverite, setFilterSeverite] = useState('Tous');
  const [filterDept, setFilterDept] = useState('Tous');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');

  const generateReport = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/reports/generate', {
        typeRapport,
        filterSeverite,
        filterDepartement: filterDept,
        dateDebut,
        dateFin,
      });
      if (res.data.success) {
        setReportData(res.data.report);
      }
    } catch (error) {
      alert("Erreur génération de rapport : " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAnalyst) generateReport();
  }, [typeRapport, isAnalyst]);

  const groupedReportItems = React.useMemo(() => {
    if (!reportData || !reportData.items) return [];
    
    const groups = {
      manual: {
        id: 'manual',
        name: 'Failles Manuelles / Sans Scan',
        date: null,
        vulns: []
      }
    };
    
    reportData.items.forEach(v => {
      if (v.scanOrigine) {
        const scanId = typeof v.scanOrigine === 'object' ? v.scanOrigine._id : v.scanOrigine;
        const scanName = typeof v.scanOrigine === 'object' ? v.scanOrigine.nom : `Scan ID: ${scanId}`;
        const scanDate = typeof v.scanOrigine === 'object' ? v.scanOrigine.dateDebut : null;
        
        if (!groups[scanId]) {
          groups[scanId] = {
            id: scanId,
            name: scanName,
            date: scanDate,
            vulns: []
          };
        }
        groups[scanId].vulns.push(v);
      } else {
        groups.manual.vulns.push(v);
      }
    });

    return Object.values(groups).sort((a, b) => {
      if (a.id === 'manual') return 1;
      if (b.id === 'manual') return -1;
      return new Date(b.date || 0) - new Date(a.date || 0);
    }).filter(g => g.vulns.length > 0);
  }, [reportData]);

  const exportToPDF = () => {
    try {
      if (!reportData || !reportData.items || reportData.items.length === 0) {
        alert('Aucune donnée à exporter. Veuillez d\'abord générer un rapport contenant des vulnérabilités.');
        return;
      }

      const doc = new jsPDF();
      
      // Titre et en-tête
      doc.setFillColor(11, 15, 25); // SOC Dark
      doc.rect(0, 0, doc.internal.pageSize.width, 40, 'F');
      
      doc.setTextColor(0, 240, 255); // Cyber Cyan
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text("SOC DATA PROTECT DEFENSE - RAPPORT D'AUDIT", 14, 20);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.text(`Type de rapport : ${typeRapport} | Date : ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

      // Résumé Statistique
      doc.setTextColor(50, 50, 50);
      doc.setFontSize(13);
      doc.text('Résumé Exécutif des Failles :', 14, 52);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const summaryText = `Total Failles : ${reportData.summary?.total || 0} | Critiques : ${reportData.summary?.critical || 0} | Hautes : ${reportData.summary?.high || 0} | Corrigées : ${reportData.summary?.resolved || 0} | Taux de Résolution : ${reportData.summary?.resolutionRate || 0}%`;
      doc.text(summaryText, 14, 60);

      let currentY = 68;

      groupedReportItems.forEach((group) => {
        doc.setTextColor(0, 240, 255);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(group.name, 14, currentY);
        currentY += 4;

        const tableColumn = ["CVE", "Titre", "Sévérité", "CVSS", "Actif", "Département", "Statut", "SLA"];
        const tableRows = group.vulns.map(v => [
          v.cve || 'N/A',
          v.titre || 'Sans Titre',
          v.severite || 'Inconnue',
          v.cvssScore !== undefined ? v.cvssScore : 'N/A',
          v.actifConcerne?.nom || 'N/A',
          v.actifConcerne?.departement || 'N/A',
          v.statut || 'Inconnu',
          v.dateLimite ? new Date(v.dateLimite).toLocaleDateString('fr-FR') : 'N/A'
        ]);

        autoTable(doc, {
          head: [tableColumn],
          body: tableRows,
          startY: currentY,
          theme: 'grid',
          styles: { fontSize: 8, font: 'helvetica' },
          headStyles: { fillColor: [23, 30, 49], textColor: [0, 240, 255], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [245, 247, 250] },
          margin: { bottom: 15 }
        });

        currentY = doc.lastAutoTable.finalY + 15;
      });

      doc.save(`SOC_Rapport_${typeRapport}_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error("Erreur lors de la création du PDF :", error);
      alert("Erreur lors de la génération PDF : " + error.message);
    }
  };

  const exportToExcel = () => {
    if (!reportData || !reportData.items || reportData.items.length === 0) {
      alert("Aucune donnée à exporter en Excel.");
      return;
    }

    const wb = XLSX.utils.book_new();

    // Sheet global avec toutes les données
    const allWsData = reportData.items.map(v => ({
      "Scan Origine": typeof v.scanOrigine === 'object' && v.scanOrigine ? v.scanOrigine.nom : 'Failles Manuelles',
      "CVE ID": v.cve || 'N/A',
      "CWE ID": v.cwe || 'N/A',
      "Titre Vulnérabilité": v.titre || '',
      "Score CVSS": v.cvssScore !== undefined ? v.cvssScore : '',
      "Niveau Sévérité": v.severite || '',
      "Actif Informatique": v.actifConcerne?.nom || 'N/A',
      "Adresse IP": v.actifConcerne?.adresseIP || 'N/A',
      "Département": v.actifConcerne?.departement || 'N/A',
      "Statut de Remédiation": v.statut || '',
      "Responsable": v.responsableNom || 'Non assigné',
      "Date de Découverte": v.createdAt ? new Date(v.createdAt).toLocaleDateString('fr-FR') : 'N/A',
      "Date Limite (SLA)": v.dateLimite ? new Date(v.dateLimite).toLocaleDateString('fr-FR') : 'N/A',
    }));

    const wsGlobal = XLSX.utils.json_to_sheet(allWsData);
    XLSX.utils.book_append_sheet(wb, wsGlobal, "Tous les Scans");

    // Sheets individuelles par scan
    groupedReportItems.forEach((group) => {
      const wsData = group.vulns.map(v => ({
        "CVE ID": v.cve || 'N/A',
        "CWE ID": v.cwe || 'N/A',
        "Titre Vulnérabilité": v.titre || '',
        "Score CVSS": v.cvssScore !== undefined ? v.cvssScore : '',
        "Niveau Sévérité": v.severite || '',
        "Actif Informatique": v.actifConcerne?.nom || 'N/A',
        "Adresse IP": v.actifConcerne?.adresseIP || 'N/A',
        "Département": v.actifConcerne?.departement || 'N/A',
        "Statut de Remédiation": v.statut || '',
        "Responsable": v.responsableNom || 'Non assigné',
        "Date de Découverte": v.createdAt ? new Date(v.createdAt).toLocaleDateString('fr-FR') : 'N/A',
        "Date Limite (SLA)": v.dateLimite ? new Date(v.dateLimite).toLocaleDateString('fr-FR') : 'N/A',
      }));

      const ws = XLSX.utils.json_to_sheet(wsData);
      
      let sheetName = group.name.replace(/[\[\]\*\\\/\?]/g, '').substring(0, 31);
      if (!sheetName) sheetName = "Failles";
      let counter = 1;
      let uniqueSheetName = sheetName;
      while (wb.SheetNames.includes(uniqueSheetName)) {
        uniqueSheetName = `${sheetName.substring(0, 27)}_${counter}`;
        counter++;
      }
      
      XLSX.utils.book_append_sheet(wb, ws, uniqueSheetName);
    });
    XLSX.writeFile(wb, `SOC_Audit_${typeRapport}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportToCSV = () => {
    let csvContent = "";

    groupedReportItems.forEach(group => {
      csvContent += `\n"--- SCAN: ${group.name.replace(/"/g, '""')} ---"\n`;
      const headers = "CVE,Titre,Severite,CVSS,Actif,Departement,Statut,SLA,Responsable\n";
      csvContent += headers;
      
      const rows = group.vulns.map(v => 
        `"${v.cve || ''}","${(v.titre || '').replace(/"/g, '""')}","${v.severite || ''}",${v.cvssScore || 0},"${v.actifConcerne?.nom || ''}","${v.actifConcerne?.departement || ''}","${v.statut || ''}","${v.dateLimite ? new Date(v.dateLimite).toLocaleDateString('fr-FR') : 'N/A'}","${v.responsableNom || ''}"`
      ).join("\n");
      
      csvContent += rows + "\n";
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `SOC_Data_${typeRapport}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isAnalyst) {
    return (
      <div className="bg-soc-card border border-soc-border p-8 rounded-2xl text-center max-w-lg mx-auto mt-12">
        <Lock className="w-12 h-12 text-amber-400 mx-auto mb-3 animate-bounce" />
        <h3 className="text-lg font-extrabold text-white">MODULE RAPPORTS (RBAC RESTREINT)</h3>
        <p className="text-xs font-mono text-slate-300 mt-2 leading-relaxed">
          Le Module 7 (Rapports & Exports PDF/Excel) est accessible uniquement aux <strong>Administrateurs</strong> et aux <strong>Analystes Sécurité</strong>. Votre profil actuel est : <strong>{currentUser?.role || 'Technicien'}</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-soc-card border border-soc-border p-5 rounded-2xl shadow-lg backdrop-blur-md">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <FileSpreadsheet className="w-6 h-6 text-cyber-cyan animate-pulse" />
            GÉNÉRATEUR DE RAPPORTS & EXPORTS D'AUDIT (PDF / EXCEL)
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Production de rapports périodiques (Journalier, Hebdomadaire, Mensuel) pour la direction et les auditeurs
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={exportToPDF}
            disabled={!reportData || !reportData.items?.length}
            className="btn-red px-3.5 py-2 font-bold text-xs font-mono flex items-center gap-2"
          >
            <FileText className="w-4 h-4" /> Export PDF (jsPDF)
          </button>

          <button
            onClick={exportToExcel}
            disabled={!reportData || !reportData.items?.length}
            className="btn-cyan px-3.5 py-2 font-bold text-xs font-mono flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Export Excel (.xlsx)
          </button>

          <button
            onClick={exportToCSV}
            disabled={!reportData || !reportData.items?.length}
            className="btn-secondary px-3.5 py-2 font-semibold text-xs font-mono"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Formulaire de Configuration du Rapport */}
      <form onSubmit={generateReport} className="bg-soc-card border border-soc-border p-5 rounded-2xl shadow-xl grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
        <div>
          <label className="block font-bold text-slate-300 uppercase mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-cyber-cyan" /> Périodicité / Type :
          </label>
          <select
            value={typeRapport}
            onChange={(e) => setTypeRapport(e.target.value)}
            className="input-soc font-extrabold text-white py-2"
          >
            <option value="Journalier">Rapport Journalier (24h)</option>
            <option value="Hebdomadaire">Rapport Hebdomadaire (7j)</option>
            <option value="Mensuel">Rapport Mensuel (30j)</option>
            <option value="Global">Rapport Global Complet</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-300 uppercase mb-1.5">Filtre Sévérité :</label>
          <select value={filterSeverite} onChange={(e) => setFilterSeverite(e.target.value)} className="input-soc py-2 font-bold text-cyber-red">
            <option value="Tous">Toutes sévérités</option>
            <option value="Critical">Critiques (≥ 9.0) uniquement</option>
            <option value="High">Hautes & Critiques</option>
            <option value="Medium">Moyennes et plus</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-300 uppercase mb-1.5">Filtre Département :</label>
          <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="input-soc py-2 font-bold text-purple-300">
            <option value="Tous">Tous les départements</option>
            <option value="IT">IT & Infra</option>
            <option value="Production">Production</option>
            <option value="Finance">Finance</option>
            <option value="RH">RH</option>
            <option value="R&D">R&D</option>
          </select>
        </div>

        <div className="flex items-end">
          <button type="submit" disabled={loading} className="btn-cyan w-full py-2.5 font-extrabold uppercase tracking-wider">
            {loading ? 'Génération...' : 'Générer le rapport SOC'}
          </button>
        </div>
      </form>

      {/* Affichage des Statistiques et du Tableau du Rapport */}
      {loading ? (
        <div className="p-12 text-center text-cyber-cyan font-mono text-xs animate-pulse font-bold bg-soc-card rounded-2xl border border-soc-border">
          ⚡ AGRÉGATION DES TÉLÉMÉTRIES ET GÉNÉRATION DU RAPPORT...
        </div>
      ) : !reportData ? (
        <div className="p-12 text-center text-slate-400 font-mono text-xs bg-soc-card rounded-2xl border border-soc-border">
          Cliquez sur "Générer le rapport SOC" pour visualiser les données.
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
          {/* Cartes KPI du Rapport */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-soc-card border border-soc-border p-4 rounded-xl text-center shadow">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Failles Auditées</span>
              <span className="text-2xl font-extrabold font-mono text-white mt-1 block">{reportData.summary?.total || 0}</span>
            </div>
            <div className="bg-cyber-red/10 border border-cyber-red/40 p-4 rounded-xl text-center shadow">
              <span className="text-[10px] font-mono font-bold text-cyber-red uppercase block">Critiques (P1)</span>
              <span className="text-2xl font-extrabold font-mono text-cyber-red mt-1 block">{reportData.summary?.critical || 0}</span>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/40 p-4 rounded-xl text-center shadow">
              <span className="text-[10px] font-mono font-bold text-cyber-orange uppercase block">Sévérité Haute</span>
              <span className="text-2xl font-extrabold font-mono text-cyber-orange mt-1 block">{reportData.summary?.high || 0}</span>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/40 p-4 rounded-xl text-center shadow">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase block">Corrigées / Résolues</span>
              <span className="text-2xl font-extrabold font-mono text-emerald-400 mt-1 block">{reportData.summary?.resolved || 0}</span>
            </div>
            <div className="bg-cyber-cyan/10 border border-cyber-cyan/40 p-4 rounded-xl text-center shadow">
              <span className="text-[10px] font-mono font-bold text-cyber-cyan uppercase block">Taux Résolution</span>
              <span className="text-2xl font-extrabold font-mono text-cyber-cyan mt-1 block">{reportData.summary?.resolutionRate || 0}%</span>
            </div>
          </div>

          {/* Tableaux de Visualisation du Rapport (Groupés par scan) */}
          <div className="space-y-6">
            {groupedReportItems.map((group) => (
              <div key={group.id} className="bg-soc-card border border-soc-border rounded-2xl shadow-xl overflow-hidden">
                <div className="p-4 bg-soc-surface border-b border-soc-border flex items-center justify-between font-mono text-xs text-white font-bold">
                  <div className="flex items-center gap-3">
                    <h3 className="font-mono font-bold text-white uppercase tracking-wider text-sm flex items-center gap-3">
                      {group.name}
                      <span className="bg-soc-dark px-2.5 py-1 rounded-md text-[10px] font-mono text-cyber-cyan border border-cyber-cyan/30 shadow-[0_0_8px_rgba(0,255,255,0.2)]">
                        {group.vulns.length} enregistrements
                      </span>
                    </h3>
                  </div>
                  {group.date && (
                    <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5 shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                      Scan du {new Date(group.date).toLocaleDateString('fr-FR')} à {new Date(group.date).toLocaleTimeString('fr-FR')}
                    </div>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="bg-soc-dark border-b border-soc-border font-mono text-[11px] uppercase text-slate-300 font-extrabold">
                        <th className="p-3">CVE ID</th>
                        <th className="p-3">Titre de la Faille</th>
                        <th className="p-3">Sévérité / CVSS</th>
                        <th className="p-3">Actif Informatique</th>
                        <th className="p-3">Département</th>
                        <th className="p-3">Statut</th>
                        <th className="p-3">SLA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-soc-border/50">
                      {group.vulns.map((item, idx) => (
                        <tr key={idx} className="hover:bg-soc-hover/50 transition-colors font-mono">
                          <td className="p-3 text-cyber-cyan font-bold">{item.cve || 'N/A'}</td>
                          <td className="p-3 font-sans font-extrabold text-white max-w-[250px] truncate">{item.titre}</td>
                          <td className="p-3 font-bold">
                            <span className={item.severite === 'Critical' ? 'text-cyber-red' : item.severite === 'High' ? 'text-cyber-orange' : 'text-yellow-400'}>
                              {item.severite} ({item.cvssScore})
                            </span>
                          </td>
                          <td className="p-3 text-slate-200">{item.actifConcerne?.nom || 'Inconnu'} ({item.actifConcerne?.adresseIP})</td>
                          <td className="p-3 text-purple-300 font-semibold">{item.actifConcerne?.departement || 'N/A'}</td>
                          <td className="p-3 text-emerald-400 font-bold">{item.statut}</td>
                          <td className="p-3 text-slate-300">{new Date(item.dateLimite).toLocaleDateString('fr-FR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Reports;
