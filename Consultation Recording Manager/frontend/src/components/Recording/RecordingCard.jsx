import React from 'react';
import { 
  Play, 
  Download, 
  Trash2, 
  Sparkles, 
  FileText, 
  FileAudio, 
  FileVideo, 
  Calendar,
  Layers
} from 'lucide-react';

const RecordingCard = ({ recording, onPlay, onDelete, onTranscribe, onSummary, onSelect }) => {
  const clientName = recording.consultation?.clientName || 'Unassociated';
  const sizeMb = (recording.fileSize / (1024 * 1024)).toFixed(1);

  const statusColors = {
    uploaded: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    transcribed: 'bg-blue-50/80 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/30',
    summarized: 'bg-emerald-50/80 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/30',
  };

  const formattedDate = new Date(recording.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const finalDownloadUrl = recording.fileUrl.startsWith('/uploads/') 
    ? `http://localhost:5000${recording.fileUrl}` 
    : recording.fileUrl;

  return (
    <div className="glass-card rounded-2xl border border-slate-200/50 dark:border-slate-800/50 p-5 flex flex-col justify-between hover:scale-[1.01] hover:shadow-lg transition-all duration-300">
      <div>
        {/* Header */}
        <div className="flex justify-between items-start gap-4 mb-4">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/20 dark:border-slate-700/20">
            {recording.fileType === 'video' ? (
              <FileVideo className="w-6 h-6 text-indigo-500" />
            ) : (
              <FileAudio className="w-6 h-6 text-blue-500" />
            )}
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColors[recording.status]}`}>
            {recording.status}
          </span>
        </div>

        {/* Title */}
        <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 truncate mb-1" title={recording.fileName}>
          {recording.fileName}
        </h4>
        
        {/* Metadata */}
        <div className="space-y-2 mt-3 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Client: <span className="text-slate-800 dark:text-slate-200 font-bold">{clientName}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Uploaded: {formattedDate}
          </p>
          <p className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 flex items-center justify-center font-bold text-[9px] border border-slate-400 rounded-sm">MB</span>
            Size: {sizeMb} MB
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onPlay(recording)}
            className="flex items-center justify-center gap-1 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-sm transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            Play
          </button>

          <a
            href={finalDownloadUrl}
            download={recording.fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Get
          </a>

          <button
            onClick={() => onDelete(recording._id)}
            className="flex items-center justify-center gap-1 py-2 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white text-xs font-bold transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onTranscribe(recording)}
            disabled={recording.status === 'transcribed' || recording.status === 'summarized'}
            className="flex items-center justify-center gap-1 py-2 rounded-xl border border-blue-500/25 bg-blue-500/5 hover:bg-blue-500/10 dark:border-blue-500/15 dark:hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileText className="w-3.5 h-3.5" />
            Transcript
          </button>

          <button
            onClick={() => onSummary(recording)}
            disabled={recording.status === 'summarized'}
            className="flex items-center justify-center gap-1 py-2 rounded-xl border border-cyan-500/25 bg-cyan-500/5 hover:bg-cyan-500/10 dark:border-cyan-500/15 dark:hover:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Summary
          </button>
        </div>

        {(recording.transcript || recording.summary?.finalNotes) && (
          <button
            onClick={() => onSelect(recording)}
            className="w-full text-center py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors bg-slate-50 dark:bg-slate-900 rounded-xl"
          >
            Inspect AI Insights →
          </button>
        )}
      </div>
    </div>
  );
};

export default RecordingCard;
