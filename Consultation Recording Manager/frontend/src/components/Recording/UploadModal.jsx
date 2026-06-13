import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, AlertCircle } from 'lucide-react';
import recordingService from '../../services/recordingService';
import consultationService from '../../services/consultationService';
import { toast } from 'react-toastify';

const UploadModal = ({ isOpen, onClose, consultationId = null, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [selectedConsultationId, setSelectedConsultationId] = useState(consultationId || '');
  const [consultations, setConsultations] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFile(null);
      setProgress(0);
      setError('');
      setSelectedConsultationId(consultationId || '');
      
      if (!consultationId) {
        loadConsultations();
      }
    }
  }, [isOpen, consultationId]);

  const loadConsultations = async () => {
    try {
      const data = await consultationService.getConsultations({ limit: 100 });
      setConsultations(data.consultations);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load consultations list');
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.size > 50 * 1024 * 1024) {
      setError('File size exceeds 50MB limit.');
      setFile(null);
      return;
    }

    const allowedExtensions = ['.mp3', '.wav', '.m4a', '.mp4', '.mov'];
    const filename = selectedFile.name.toLowerCase();
    const isValid = allowedExtensions.some(ext => filename.endsWith(ext));
    
    if (!isValid) {
      setError('Unsupported format. Supported: mp3, wav, m4a, mp4, mov');
      setFile(null);
      return;
    }

    setError('');
    setFile(selectedFile);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }
    if (!selectedConsultationId) {
      toast.error('Please select a consultation');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');

    const formData = new FormData();
    formData.append('recording', file);
    formData.append('consultationId', selectedConsultationId);

    try {
      await recordingService.uploadRecording(formData, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setProgress(percentCompleted);
      });
      toast.success('Recording uploaded successfully!');
      if (onUploadSuccess) onUploadSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload recording');
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" />
            Upload Recording
          </h3>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleUpload} className="space-y-6">
          {/* Consultation Selection */}
          {!consultationId && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Associate with Consultation *
              </label>
              <select
                value={selectedConsultationId}
                onChange={(e) => setSelectedConsultationId(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm"
              >
                <option value="">Select a consultation...</option>
                {consultations.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.clientName} - {c.consultationType} ({new Date(c.consultationDate).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* File Selection Area */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Recording File *
            </label>
            <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary dark:hover:border-primary rounded-2xl p-8 flex flex-col items-center justify-center transition-all bg-slate-50/50 dark:bg-slate-900/20">
              <input
                type="file"
                accept=".mp3,.wav,.m4a,.mp4,.mov"
                onChange={handleFileChange}
                disabled={uploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-10 h-10 text-slate-400 mb-3" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Click to browse or drag & drop
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Audio (mp3, wav, m4a) or Video (mp4, mov) up to 50MB
              </span>
            </div>
          </div>

          {/* Selected File Details */}
          {file && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50">
              <FileText className="w-8 h-8 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Upload Progress Bar */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || !file || !selectedConsultationId}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-md"
            >
              {uploading ? 'Uploading...' : 'Start Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
