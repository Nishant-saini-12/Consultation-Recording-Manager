import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, X, RotateCcw, RotateCw, Maximize2 } from 'lucide-react';

const RecordingPlayer = ({ fileUrl, fileName, fileType, onClose }) => {
  const mediaRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const finalUrl = fileUrl.startsWith('/uploads/') 
    ? `http://localhost:5000${fileUrl}` 
    : fileUrl;

  const togglePlay = () => {
    if (isPlaying) {
      mediaRef.current.pause();
    } else {
      mediaRef.current.play().catch((err) => console.error('Play error:', err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    setCurrentTime(mediaRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    setDuration(mediaRef.current.duration);
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    mediaRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    mediaRef.current.volume = vol;
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    mediaRef.current.muted = nextMute;
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const skipForward = () => {
    mediaRef.current.currentTime = Math.min(mediaRef.current.currentTime + 10, duration);
  };

  const skipBackward = () => {
    mediaRef.current.currentTime = Math.max(mediaRef.current.currentTime - 10, 0);
  };

  const handleFullScreen = () => {
    if (fileType === 'video' && mediaRef.current) {
      if (mediaRef.current.requestFullscreen) {
        mediaRef.current.requestFullscreen();
      } else if (mediaRef.current.webkitRequestFullscreen) {
        mediaRef.current.webkitRequestFullscreen();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl glass-card rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col relative animate-slide-up shadow-2xl overflow-hidden bg-slate-900/90 text-white">
        
        {/* Ambient glow backgrounds */}
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-accent/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top bar */}
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div className="min-w-0">
            <span className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider bg-primary/30 border border-primary/50 text-primary-light">
              Built-in Player ({fileType})
            </span>
            <h4 className="text-lg font-bold truncate mt-1 text-slate-100">{fileName}</h4>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Window */}
        <div className="relative z-10 w-full flex items-center justify-center rounded-2xl bg-black/40 border border-white/5 overflow-hidden mb-6 aspect-video max-h-[320px]">
          {fileType === 'video' ? (
            <video
              ref={mediaRef}
              src={finalUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => setIsPlaying(false)}
              onClick={togglePlay}
              className="w-full h-full object-contain cursor-pointer"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 w-full h-full text-center">
              <audio
                ref={mediaRef}
                src={finalUrl}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
              <div className={`w-28 h-28 rounded-full border-4 border-slate-700 bg-slate-950 flex items-center justify-center shadow-lg shadow-black/40 relative overflow-hidden transition-all duration-1000 ${isPlaying ? 'animate-spin' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-primary animate-ping"></div>
                </div>
                <div className="absolute inset-4 rounded-full border border-slate-800/40 animate-pulse"></div>
                <div className="absolute inset-8 rounded-full border border-slate-800/40"></div>
                <div className="absolute inset-12 rounded-full border border-slate-800/40 animate-pulse"></div>
              </div>
              <p className="mt-4 text-xs text-slate-400 italic">Streaming Audio File...</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="relative z-10 space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary-light transition-all"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={toggleMute}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={skipBackward}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                title="Rewind 10s"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
              
              <button
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-primary hover:bg-primary-light text-white flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-105 transition-all"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
              </button>
              
              <button
                onClick={skipForward}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                title="Forward 10s"
              >
                <RotateCw className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full sm:w-auto flex justify-end">
              {fileType === 'video' && (
                <button
                  onClick={handleFullScreen}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                  title="Fullscreen"
                >
                  <Maximize2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RecordingPlayer;
