import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, FileText, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import api from '../../services/api';

const ImportScanModal = ({ isOpen, onClose, onScanImported }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    setSuccess('');
    // Validations basiques
    const validExtensions = ['.xml', '.json', '.csv', '.nessus'];
    const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
      setError(`Format de fichier non supporté. Formats acceptés : ${validExtensions.join(', ')}`);
      return;
    }
    
    if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
      setError("Le fichier est trop volumineux (max 10 MB).");
      return;
    }

    setFile(selectedFile);
  };

  const handleImport = async () => {
    if (!file) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Lecture du fichier en tant que texte
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const fileContent = e.target.result;
          
          const payload = {
            fileName: file.name,
            fileContent: fileContent,
            type: 'Actifs'
          };

          const res = await api.post('/scans/import', payload);
          
          if (res.data.success) {
            setSuccess("Rapport importé avec succès !");
            setTimeout(() => {
              onScanImported(res.data.data);
              resetAndClose();
            }, 1500);
          }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Erreur lors de l'importation du rapport.");
            setLoading(false);
        }
      };
      
      reader.onerror = () => {
        setError("Erreur de lecture du fichier.");
        setLoading(false);
      };
      
      reader.readAsText(file);
      
    } catch (err) {
      console.error(err);
      setError("Erreur inattendue lors de l'import.");
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setFile(null);
    setError('');
    setSuccess('');
    setLoading(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={loading ? undefined : resetAndClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-soc-card border border-soc-border shadow-2xl rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-soc-border bg-soc-surface flex items-center justify-between shrink-0">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 font-mono">
                <UploadCloud className="w-5 h-5 text-cyber-cyan" />
                IMPORTER UN RAPPORT DE SCAN
              </h2>
              <button 
                onClick={resetAndClose} 
                disabled={loading}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
                <p className="text-sm text-slate-400">
                    Importez des résultats depuis des outils tiers (Nessus, Nmap XML, Qualys JSON). Le système analysera automatiquement les actifs et vulnérabilités.
                </p>

                {error && (
                    <div className="bg-cyber-red/10 border border-cyber-red/30 p-3 rounded-lg flex items-start gap-3 text-cyber-red text-sm">
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div>{error}</div>
                    </div>
                )}
                
                {success && (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-lg flex items-start gap-3 text-emerald-400 text-sm">
                        <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div>{success}</div>
                    </div>
                )}

                <div 
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                        dragActive ? 'border-cyber-cyan bg-cyber-cyan/5' : 'border-soc-border hover:border-slate-500 bg-soc-dark/50'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input 
                        ref={inputRef}
                        type="file" 
                        className="hidden" 
                        accept=".xml,.json,.csv,.nessus"
                        onChange={handleChange}
                    />
                    
                    {!file ? (
                        <div className="flex flex-col items-center gap-3">
                            <UploadCloud className="w-10 h-10 text-slate-500" />
                            <p className="text-sm text-slate-300">
                                Glissez-déposez votre fichier ici, ou <button type="button" onClick={() => inputRef.current?.click()} className="text-cyber-cyan hover:underline">parcourez</button>
                            </p>
                            <p className="text-xs text-slate-500 font-mono">
                                Formats supportés: XML (Nmap), JSON, CSV, .nessus
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-soc-surface border border-soc-border flex items-center justify-center">
                                <FileText className="w-6 h-6 text-cyber-cyan" />
                            </div>
                            <div className="text-sm font-bold text-white truncate max-w-full px-4">
                                {file.name}
                            </div>
                            <div className="text-xs text-slate-500 font-mono">
                                {(file.size / 1024).toFixed(2)} KB
                            </div>
                            <button 
                                type="button" 
                                onClick={() => setFile(null)}
                                className="text-xs text-cyber-red hover:underline mt-2"
                                disabled={loading}
                            >
                                Retirer le fichier
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="px-6 py-4 border-t border-soc-border bg-soc-surface flex justify-end gap-3">
              <button 
                type="button" 
                onClick={resetAndClose}
                disabled={loading}
                className="btn-secondary px-4 py-2 text-sm disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleImport}
                disabled={!file || loading}
                className="btn-primary px-4 py-2 text-sm flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyse en cours...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-4 h-4" />
                    <span>Importer</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ImportScanModal;
