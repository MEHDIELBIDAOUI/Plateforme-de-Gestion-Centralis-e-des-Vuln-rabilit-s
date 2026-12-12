import React from 'react';
import { Bug, Loader2, ShieldAlert, Server, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const SEVERITY_STYLES = {
  Critical: 'text-cyber-red bg-cyber-red/10 border-cyber-red/40',
  High: 'text-orange-400 bg-orange-400/10 border-orange-400/40',
  Medium: 'text-amber-400 bg-amber-400/10 border-amber-400/40',
  Low: 'text-blue-400 bg-blue-400/10 border-blue-400/40',
  Info: 'text-slate-400 bg-slate-400/10 border-slate-400/40',
};

const ScanVulnerabilitiesTable = ({ scan, vulnerabilities, loading }) => {
  if (!scan) {
    return (
      <div className="bg-soc-card border border-soc-border border-dashed rounded-2xl p-12 text-center">
        <Bug className="w-10 h-10 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400 font-mono text-sm">
          Sélectionnez un scan dans le tableau ci-dessus pour afficher ses vulnérabilités.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-soc-card border border-soc-border rounded-2xl overflow-hidden shadow-xl">
      <div className="px-6 py-4 border-b border-soc-border bg-soc-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyber-red" />
            VULNÉRABILITÉS DU SCAN
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">
            <span className="text-white font-bold">{scan.nom}</span>
            {' · '}
            {scan.cible}
            {' · '}
            {scan.modeScan || 'Vulnerability Scan'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-3 py-1 rounded-full border border-soc-border bg-soc-dark text-slate-300">
            {loading ? '...' : `${vulnerabilities.length} vulnérabilité(s)`}
          </span>
          {vulnerabilities.length > 0 && (
            <Link
              to={`/vulnerabilities?scanOrigine=${scan._id}`}
              className="text-xs font-mono text-cyber-cyan hover:underline flex items-center gap-1"
            >
              Voir dans le module <ExternalLink className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-soc-dark/50 border-b border-soc-border text-xs uppercase tracking-wider text-slate-400 font-mono">
              <th className="px-6 py-3 font-semibold">CVE</th>
              <th className="px-6 py-3 font-semibold">Titre</th>
              <th className="px-6 py-3 font-semibold text-center">CVSS</th>
              <th className="px-6 py-3 font-semibold text-center">Sévérité</th>
              <th className="px-6 py-3 font-semibold">Actif</th>
              <th className="px-6 py-3 font-semibold">Service / Port</th>
              <th className="px-6 py-3 font-semibold text-center">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-soc-border/50 text-sm">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-10 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-cyber-cyan mb-2" />
                  <span className="font-mono text-xs">Chargement des vulnérabilités...</span>
                </td>
              </tr>
            ) : vulnerabilities.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-10 text-center text-slate-400 font-mono text-sm">
                  {['En attente', 'En cours', 'Planifié'].includes(scan.statut)
                    ? 'Scan en cours — les vulnérabilités apparaîtront à la fin du scan.'
                    : 'Aucune vulnérabilité déclarée pour ce scan.'}
                </td>
              </tr>
            ) : (
              vulnerabilities.map((vuln) => {
                const sevStyle = SEVERITY_STYLES[vuln.severite] || SEVERITY_STYLES.Info;
                const asset = vuln.actifConcerne;

                return (
                  <tr key={vuln._id} className="hover:bg-soc-surface/50 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs text-cyber-cyan whitespace-nowrap">
                      {vuln.cve || 'N/A'}
                    </td>
                    <td className="px-6 py-3">
                      <div className="font-bold text-white text-sm max-w-xs truncate" title={vuln.titre}>
                        {vuln.titre}
                      </div>
                      {vuln.cwe && vuln.cwe !== 'N/A' && (
                        <div className="text-[10px] font-mono text-slate-500 mt-0.5">{vuln.cwe}</div>
                      )}
                    </td>
                    <td className="px-6 py-3 text-center">
                      <span className="font-mono font-bold text-white">{vuln.cvssScore?.toFixed(1)}</span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold font-mono uppercase ${sevStyle}`}>
                        {vuln.severite}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      {asset ? (
                        <div className="flex items-center gap-1.5 text-xs font-mono">
                          <Server className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="text-white">{asset.adresseIP}</span>
                          {asset.nom && <span className="text-slate-500 truncate max-w-[100px]">({asset.nom})</span>}
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-300">
                      {vuln.service || '—'}
                      {vuln.port ? ` :${vuln.port}` : ''}
                    </td>
                    <td className="px-6 py-3 text-center">
                      <span className="text-xs font-mono text-slate-300 bg-soc-dark px-2 py-0.5 rounded border border-soc-border">
                        {vuln.statut}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScanVulnerabilitiesTable;
