import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import consultationService from '../services/consultationService';
import recordingService from '../services/recordingService';
import RecordingPlayer from '../components/Recording/RecordingPlayer';
import UploadModal from '../components/Recording/UploadModal';
import { 
  Calendar, 
  Phone, 
  Mail, 
  Tag, 
  FileText, 
  Upload, 
  Play, 
  Trash2, 
  Sparkles,
  Download,
  Save,
  Edit,
  ArrowLeft,
  BookOpen
} from 'lucide-react';
import { toast } from 'react-toastify';

const ConsultationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [consultation, setConsultation] = useState(null);
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selected recording for AI Insights
  const [selectedRec, setSelectedRec] = useState(null);
  
  // Modals & player states
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [activePlayMedia, setActivePlayMedia] = useState(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  
  // Transcript editing states
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [editedTranscriptText, setEditedTranscriptText] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const consultData = await consultationService.getConsultationById(id);
      setConsultation(consultData);
      
      const recsData = await recordingService.getRecordings({ consultationId: id });
      setRecordings(recsData.recordings);
      
      // Auto-select first recording if available and none selected yet
      if (recsData.recordings.length > 0) {
        const firstRec = recsData.recordings[0];
        setSelectedRec(firstRec);
        setEditedTranscriptText(firstRec.transcript || '');
      } else {
        setSelectedRec(null);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load consultation details');
      navigate('/consultations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleDeleteRecording = async (recId) => {
    if (window.confirm('Are you sure you want to delete this recording file? This action is permanent.')) {
      try {
        await recordingService.deleteRecording(recId);
        toast.success('Recording deleted successfully!');
        
        // Refresh listings
        const recsData = await recordingService.getRecordings({ consultationId: id });
        setRecordings(recsData.recordings);
        
        if (selectedRec?._id === recId) {
          if (recsData.recordings.length > 0) {
            setSelectedRec(recsData.recordings[0]);
            setEditedTranscriptText(recsData.recordings[0].transcript || '');
          } else {
            setSelectedRec(null);
          }
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete recording');
      }
    }
  };

  const handleTranscribe = async () => {
    if (!selectedRec) return;
    setAiGenerating(true);
    toast.info('Generating AI Transcript. Please wait...');
    try {
      const updated = await recordingService.generateTranscript(selectedRec._id);
      toast.success('Transcript generated successfully!');
      
      // Update states
      setRecordings(prev => prev.map(r => r._id === selectedRec._id ? updated : r));
      setSelectedRec(updated);
      setEditedTranscriptText(updated.transcript);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to generate transcript');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSummary = async () => {
    if (!selectedRec) return;
    setAiGenerating(true);
    toast.info('Analyzing transcript & generating summary...');
    try {
      const updated = await recordingService.generateSummary(selectedRec._id);
      toast.success('AI Summary Generated!');
      
      // Update states
      setRecordings(prev => prev.map(r => r._id === selectedRec._id ? updated : r));
      setSelectedRec(updated);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to generate summary');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSaveTranscript = () => {
    if (!selectedRec) return;
    // Save transcript locally in view (or write put handler if required)
    setSelectedRec(prev => ({
      ...prev,
      transcript: editedTranscriptText
    }));
    setRecordings(prev => prev.map(r => r._id === selectedRec._id ? { ...r, transcript: editedTranscriptText } : r));
    toast.success('Transcript updated successfully');
    setIsEditingTranscript(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!consultation) return null;

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/consultations')}
          className="p-2.5 rounded-xl border border-slate-350 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-850 dark:text-slate-100">Consultation Details</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Review details, play recordings, and generate AI insights.</p>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Client Meta */}
        <div className="lg:col-span-4 space-y-6">
          {/* Info Card */}
          <div className="glass-card rounded-2xl p-6 border space-y-5">
            <h3 className="text-lg font-bold text-slate-850 dark:text-slate-100 pb-3 border-b border-slate-200 dark:border-slate-800">
              Client Information
            </h3>
            
            <div className="space-y-3.5">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block">Name</label>
                <p className="font-semibold text-slate-850 dark:text-slate-100 mt-0.5 text-base">{consultation.clientName}</p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-650 dark:text-slate-350">
                <Tag className="w-4 h-4 text-primary" />
                <span className="font-semibold">{consultation.consultationType}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-650 dark:text-slate-350">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <span>{new Date(consultation.consultationDate).toLocaleString()}</span>
              </div>

              {consultation.clientEmail && (
                <div className="flex items-center gap-2 text-xs text-slate-650 dark:text-slate-350">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <a href={`mailto:${consultation.clientEmail}`} className="hover:underline">{consultation.clientEmail}</a>
                </div>
              )}

              {consultation.clientPhone && (
                <div className="flex items-center gap-2 text-xs text-slate-650 dark:text-slate-350">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{consultation.clientPhone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Notes Card */}
          <div className="glass-card rounded-2xl p-6 border space-y-3">
            <h3 className="text-base font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
              <BookOpen className="w-4 h-4 text-primary" />
              Session Notes
            </h3>
            <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed whitespace-pre-wrap">
              {consultation.consultationNotes || 'No notes written for this consultation.'}
            </p>
          </div>
        </div>

        {/* Right Column: Recordings & AI Drawer */}
        <div className="lg:col-span-8 space-y-6">
          {/* Recordings List */}
          <div className="glass-card rounded-2xl p-6 border">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Uploaded Recordings</h3>
              <button
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-xs shadow-sm transition-all"
              >
                <Upload className="w-4 h-4" />
                Upload Recording
              </button>
            </div>

            {recordings.length === 0 ? (
              <div className="text-center py-10 text-slate-400 dark:text-slate-500 text-sm">
                No recordings uploaded yet for this session. Upload one to start!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recordings.map((rec) => {
                  const sizeMb = (rec.fileSize / (1024 * 1024)).toFixed(1);
                  const downloadUrl = rec.fileUrl.startsWith('/uploads/') 
                    ? `http://localhost:5000${rec.fileUrl}` 
                    : rec.fileUrl;

                  return (
                    <div 
                      key={rec._id} 
                      onClick={() => {
                        setSelectedRec(rec);
                        setEditedTranscriptText(rec.transcript || '');
                        setIsEditingTranscript(false);
                      }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        selectedRec?._id === rec._id
                          ? 'border-primary bg-primary/5 dark:bg-primary/10 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/20'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500">{rec.fileType}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                            rec.status === 'summarized'
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
                              : rec.status === 'transcribed'
                              ? 'bg-blue-500/10 text-blue-500 border-blue-500/25'
                              : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-850 dark:text-slate-300 dark:border-slate-800'
                          }`}>
                            {rec.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{rec.fileName}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Size: {sizeMb} MB | {new Date(rec.createdAt).toLocaleDateString()}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/80 flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePlayMedia(rec);
                          }}
                          className="p-1.5 rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-white transition-all"
                          title="Stream Player"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <a
                          href={downloadUrl}
                          download={rec.fileName}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRecording(rec._id);
                          }}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-550 text-red-500 hover:text-white transition-all"
                          title="Delete File"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI Insights Panel (Details for selected recording) */}
          {selectedRec && (
            <div className="glass-card rounded-2xl p-6 border space-y-6 animate-slide-up">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Active Recording</span>
                  <h3 className="text-base font-bold text-slate-850 dark:text-slate-100 truncate max-w-[350px]">{selectedRec.fileName}</h3>
                </div>
                
                {/* AI Toggles */}
                <div className="flex gap-2 text-xs">
                  <button
                    onClick={handleTranscribe}
                    disabled={aiGenerating || selectedRec.status === 'transcribed' || selectedRec.status === 'summarized'}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-500/25 bg-blue-500/5 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold transition-all disabled:opacity-50"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Transcribe
                  </button>

                  <button
                    onClick={handleSummary}
                    disabled={aiGenerating || selectedRec.status === 'summarized'}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyan-500/25 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate Summary
                  </button>
                </div>
              </div>

              {/* AI Summary display */}
              {selectedRec.summary?.finalNotes && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    AI Summary Insight
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 text-sm">
                      <h5 className="font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Final Summary Notes</h5>
                      <p className="text-slate-700 dark:text-slate-350 leading-relaxed text-xs">{selectedRec.summary.finalNotes}</p>
                    </div>

                    {selectedRec.summary.keyPoints?.length > 0 && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 text-sm">
                        <h5 className="font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Key Discussion Points</h5>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-350 text-xs">
                          {selectedRec.summary.keyPoints.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedRec.summary.recommendations?.length > 0 && (
                      <div className="p-4 rounded-xl bg-cyan-500/5 dark:bg-cyan-500/10 border border-cyan-500/20 dark:border-cyan-500/20 text-sm">
                        <h5 className="font-bold text-xs text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-2">Recommendations</h5>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-350 text-xs">
                          {selectedRec.summary.recommendations.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedRec.summary.actionItems?.length > 0 && (
                      <div className="p-4 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 dark:border-primary/20 text-sm">
                        <h5 className="font-bold text-xs text-primary dark:text-primary-light uppercase tracking-wider mb-2">Action Items</h5>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-350 text-xs">
                          {selectedRec.summary.actionItems.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* AI Transcript display */}
              {selectedRec.transcript ? (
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
                        className="text-xs font-semibold text-slate-500 hover:text-slate-805 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg"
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
                      rows="8"
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100 font-mono leading-relaxed"
                    ></textarea>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 text-xs font-mono leading-relaxed max-h-[200px] overflow-y-auto text-slate-700 dark:text-slate-350 whitespace-pre-line">
                      {selectedRec.transcript}
                    </div>
                  )}
                </div>
              ) : (
                <div className="pt-4 border-t border-slate-250 dark:border-slate-800 text-center py-6 text-slate-400 text-xs font-semibold">
                  No transcript generated yet for this recording. Click "Transcribe" above.
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* Built-in player */}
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
        consultationId={id}
        onUploadSuccess={loadData}
      />
    </div>
  );
};

export default ConsultationDetails;
