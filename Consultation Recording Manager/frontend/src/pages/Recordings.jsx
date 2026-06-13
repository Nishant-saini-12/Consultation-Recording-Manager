import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import recordingService from '../services/recordingService';
import RecordingCard from '../components/Recording/RecordingCard';
import RecordingPlayer from '../components/Recording/RecordingPlayer';
import UploadModal from '../components/Recording/UploadModal';
import { 
  Search, 
  Sparkles, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  Edit,
  Save
} from 'lucide-react';
import { toast } from 'react-toastify';

const Recordings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [recordings, setRecordings] = useState([]);
  const [, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [fileType, setFileType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Player state
  const [activePlayMedia, setActivePlayMedia] = useState(null);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Selected details drawer state
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [editedTranscriptText, setEditedTranscriptText] = useState('');
  const [, setAiGenerating] = useState(false);

  const fetchRecordings = async () => {
    try {
      setLoading(true);
      const data = await recordingService.getRecordings({
        page,
        limit: 8,
        search,
        fileType,
        startDate,
        endDate,
      });
      setRecordings(data.recordings);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load recordings library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordings();
  }, [page, fileType, startDate, endDate]);

  // Handle URL actions
  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'upload') {
      setIsUploadOpen(true);
      searchParams.delete('action');
      setSearchParams(searchParams);
    }
  }, [searchParams]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchRecordings();
  };

  const handleClearFilters = () => {
    setSearch('');
    setFileType('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this recording file? This action is permanent.')) {
      try {
        await recordingService.deleteRecording(id);
        toast.success('Recording deleted successfully!');
        
        if (selectedRecording?._id === id) {
          setSelectedRecording(null);
        }
        
        fetchRecordings();
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete recording');
      }
    }
  };

  const handleTranscribe = async (rec) => {
    setAiGenerating(true);
    toast.info('Generating AI Transcript. Please wait...');
    try {
      const updated = await recordingService.generateTranscript(rec._id);
      toast.success('Transcript generated successfully!');
      
      setRecordings((prev) => prev.map((r) => (r._id === rec._id ? updated : r)));
      
      if (selectedRecording?._id === rec._id) {
        setSelectedRecording(updated);
        setEditedTranscriptText(updated.transcript);
      }
      fetchRecordings();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to generate transcript');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSummary = async (rec) => {
    setAiGenerating(true);
    toast.info('Analyzing transcript & generating summary...');
    try {
      const updated = await recordingService.generateSummary(rec._id);
      toast.success('AI Summary Generated!');
      
      setRecordings((prev) => prev.map((r) => (r._id === rec._id ? updated : r)));
      
      if (selectedRecording?._id === rec._id) {
        setSelectedRecording(updated);
      }
      fetchRecordings();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to generate summary');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSelectRecording = (rec) => {
    setSelectedRecording(rec);
    setEditedTranscriptText(rec.transcript || '');
    setIsEditingTranscript(false);
  };

  const handleSaveTranscript = () => {
    // Locally save transcript updates
    setSelectedRecording((prev) => ({
      ...prev,
      transcript: editedTranscriptText,
    }));
    setRecordings((prev) =>
      prev.map((r) =>
        r._id === selectedRecording._id ? { ...r, transcript: editedTranscriptText } : r
      )
    );
    toast.success('Transcript updated successfully');
    setIsEditingTranscript(false);
  };

  return (
    <div className="space-y-6 animate-slide-up relative">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Recording Library</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Access, view, play, and generate AI insights for your records.
          </p>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all shadow-md shadow-primary/20 hover:shadow-primary/30"
        >
          Upload Recording
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`space-y-6 ${selectedRecording ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {/* Filters */}
          <form onSubmit={handleFilterSubmit} className="glass-card rounded-2xl border border-slate-200/50 dark:border-slate-800/50 p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search client, notes, text..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100"
                />
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              </div>

              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100"
              >
                <option value="">All Types</option>
                <option value="audio">Audio Only</option>
                <option value="video">Video Only</option>
              </select>

              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100"
                  title="Uploaded After Date"
                />
              </div>

              <div className="relative">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100"
                  title="Uploaded Before Date"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              >
                Clear
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl shadow-md transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </form>

          {/* Cards Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : recordings.length === 0 ? (
            <div className="text-center py-20 bg-white/40 dark:bg-slate-900/40 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
              <p className="text-slate-400 dark:text-slate-500 font-medium">No recordings found. Try uploading one!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {recordings.map((rec) => (
                <RecordingCard
                  key={rec._id}
                  recording={rec}
                  onPlay={(r) => setActivePlayMedia(r)}
                  onDelete={handleDelete}
                  onTranscribe={handleTranscribe}
                  onSummary={handleSummary}
                  onSelect={handleSelectRecording}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Page <span className="font-semibold">{page}</span> of <span className="font-semibold">{pages}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700 dark:text-slate-300"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === pages}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700 dark:text-slate-300"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selected details drawer */}
        {selectedRecording && (
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-slide-up sticky top-20 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">AI Insights</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Client: {selectedRecording.consultation?.clientName || 'N/A'}
                </p>
              </div>
              <button
                onClick={() => setSelectedRecording(null)}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              >
                Close
              </button>
            </div>

            {/* AI Summary Cards */}
            {selectedRecording.summary?.finalNotes && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-cyan-500" />
                  AI Summary
                </h4>
                
                {/* Final Notes */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 text-sm">
                  <h5 className="font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Final Summary Notes</h5>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{selectedRecording.summary.finalNotes}</p>
                </div>

                {/* Key Points */}
                {selectedRecording.summary.keyPoints?.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 text-sm">
                    <h5 className="font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Key Discussion Points</h5>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedRecording.summary.keyPoints.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommendations */}
                {selectedRecording.summary.recommendations?.length > 0 && (
                  <div className="p-4 rounded-xl bg-cyan-500/5 dark:bg-cyan-500/10 border border-cyan-500/20 dark:border-cyan-500/20 text-sm">
                    <h5 className="font-bold text-xs text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-2">Recommendations</h5>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedRecording.summary.recommendations.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Action Items */}
                {selectedRecording.summary.actionItems?.length > 0 && (
                  <div className="p-4 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 dark:border-primary/20 text-sm">
                    <h5 className="font-bold text-xs text-primary dark:text-primary-light uppercase tracking-wider mb-2">Action Items</h5>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedRecording.summary.actionItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* AI Transcript */}
            {selectedRecording.transcript && (
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                    <FileText className="w-4 h-4 text-blue-500" />
                    Transcribed Script
                  </h4>
                  {isEditingTranscript ? (
                    <button
                      onClick={handleSaveTranscript}
                      className="text-xs font-semibold text-primary hover:text-primary-light flex items-center gap-1 bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsEditingTranscript(true)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                </div>

                {isEditingTranscript ? (
                  <textarea
                    value={editedTranscriptText}
                    onChange={(e) => setEditedTranscriptText(e.target.value)}
                    rows="12"
                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100 font-mono leading-relaxed"
                  ></textarea>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 text-xs font-mono leading-relaxed max-h-[300px] overflow-y-auto text-slate-700 dark:text-slate-300 whitespace-pre-line">
                    {selectedRecording.transcript}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Built-in Audio/Video Player Overlay */}
      {activePlayMedia && (
        <RecordingPlayer
          fileUrl={activePlayMedia.fileUrl}
          fileName={activePlayMedia.fileName}
          fileType={activePlayMedia.fileType}
          onClose={() => setActivePlayMedia(null)}
        />
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={fetchRecordings}
      />
    </div>
  );
};

export default Recordings;
