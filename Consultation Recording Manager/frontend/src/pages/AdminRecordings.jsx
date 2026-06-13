import React, { useState, useEffect } from 'react';
import recordingService from '../services/recordingService';
import RecordingPlayer from '../components/Recording/RecordingPlayer';
import { Video, Search, Play, Download, Layers, Calendar, User } from 'lucide-react';
import { toast } from 'react-toastify';

const AdminRecordings = () => {
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activePlayMedia, setActivePlayMedia] = useState(null);

  const fetchRecordings = async () => {
    try {
      setLoading(true);
      const data = await recordingService.getRecordings({
        limit: 100,
        search,
      });
      setRecordings(data.recordings);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load recordings log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordings();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRecordings();
  };

  const statusColors = {
    uploaded: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    transcribed: 'bg-blue-50/80 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/30',
    summarized: 'bg-emerald-50/80 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/30',
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Platform Recordings</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          A static monitor of all consultation audio and video recording files stored across the system.
        </p>
      </div>

      {/* Search Filter */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/40 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client, file name, consultant..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-xs"
          />
          <button type="submit" className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-primary">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recordings.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-white/40 dark:bg-slate-900/40 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
              <p className="text-slate-400 dark:text-slate-500 font-medium">No recordings found.</p>
            </div>
          ) : (
            recordings.map((rec) => {
              const clientName = rec.consultation?.clientName || 'N/A';
              const consultantName = rec.consultant?.name || 'Unknown';
              const sizeMb = (rec.fileSize / (1024 * 1024)).toFixed(1);
              const formattedDate = new Date(rec.createdAt).toLocaleDateString();
              const downloadUrl = rec.fileUrl.startsWith('/uploads/') 
                ? `http://localhost:5000${rec.fileUrl}` 
                : rec.fileUrl;

              return (
                <div key={rec._id} className="glass-card rounded-2xl border border-slate-200/50 dark:border-slate-800/50 p-5 flex flex-col justify-between hover:scale-[1.01] transition-all duration-300">
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <span className="px-2 py-0.5 rounded-md text-[9px] uppercase font-bold tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {rec.fileType}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${statusColors[rec.status]}`}>
                        {rec.status}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate mb-3" title={rec.fileName}>
                      {rec.fileName}
                    </h4>

                    <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                      <p className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        Client: <span className="font-semibold text-slate-700 dark:text-slate-350">{clientName}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        Consultant: <span className="font-semibold text-slate-700 dark:text-slate-350">{consultantName}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Date: {formattedDate}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 flex items-center justify-center font-bold text-[9px] border border-slate-400 rounded-sm">MB</span>
                        Size: {sizeMb} MB
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setActivePlayMedia(rec)}
                      className="flex items-center justify-center gap-1 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-sm transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Stream
                    </button>

                    <a
                      href={downloadUrl}
                      download={rec.fileName}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs text-center transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Media Player */}
      {activePlayMedia && (
        <RecordingPlayer
          fileUrl={activePlayMedia.fileUrl}
          fileName={activePlayMedia.fileName}
          fileType={activePlayMedia.fileType}
          onClose={() => setActivePlayMedia(null)}
        />
      )}
    </div>
  );
};

export default AdminRecordings;
