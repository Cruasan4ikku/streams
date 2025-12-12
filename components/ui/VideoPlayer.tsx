import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  title?: string;
  onPlay?: (currentTime: number) => void;
  onPause?: (currentTime: number) => void;
  onEnded?: (currentTime: number) => void;
  onTimeUpdate?: (currentTime: number) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  poster,
  autoPlay = false,
  title,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (autoPlay && videoRef.current) {
        videoRef.current.play().catch(e => console.log("Autoplay prevented", e));
    }
    return () => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    }
  }, [autoPlay]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      setProgress(current);
      if (onTimeUpdate) onTimeUpdate(current);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setProgress(time);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };
  
  const handlePlayInternal = () => { 
      setIsPlaying(true); 
      if(onPlay && videoRef.current) onPlay(videoRef.current.currentTime); 
  };
  const handlePauseInternal = () => { 
      setIsPlaying(false); 
      if(onPause && videoRef.current) onPause(videoRef.current.currentTime); 
  };
  const handleEndedInternal = () => { 
      setIsPlaying(false); 
      setShowControls(true); 
      if(onEnded && videoRef.current) onEnded(videoRef.current.currentTime); 
  };

  return (
    <div 
      ref={containerRef}
      className="relative group bg-black w-full h-full flex items-center justify-center overflow-hidden rounded-lg select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-contain"
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={handlePlayInternal}
        onPause={handlePauseInternal}
        onEnded={handleEndedInternal}
      />

      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/10 transition-colors group-hover:bg-black/20">
           <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg scale-90 group-hover:scale-100 transition-transform duration-200">
              <Play size={32} className="text-white fill-current ml-1" />
           </div>
        </div>
      )}

      {title && showControls && (
          <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-300 pointer-events-none">
              <h3 className="text-white font-medium text-shadow drop-shadow-md">{title}</h3>
          </div>
      )}

      <div className={`absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
         <div className="flex items-center gap-3 mb-2">
            <span className="text-xs text-slate-200 font-mono min-w-[35px]">{formatTime(progress)}</span>
            <div className="flex-1 relative h-1 group/slider">
               <input 
                  type="range" 
                  min="0" 
                  max={duration || 100} 
                  value={progress} 
                  onChange={handleSeek}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
               />
               <div className="absolute inset-0 bg-white/30 rounded-full overflow-hidden">
                   <div className="h-full bg-indigo-500 relative" style={{ width: `${(progress / (duration || 1)) * 100}%` }}></div>
               </div>
               <div className="absolute h-3 w-3 bg-white rounded-full top-1/2 -translate-y-1/2 shadow scale-0 group-hover/slider:scale-100 transition-transform duration-100 pointer-events-none" style={{ left: `${(progress / (duration || 1)) * 100}%` }}></div>
            </div>
            <span className="text-xs text-slate-200 font-mono min-w-[35px] text-right">{formatTime(duration)}</span>
         </div>

         <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <button onClick={togglePlay} className="text-white hover:text-indigo-400 transition">
                  {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
               </button>
               
               <div className="flex items-center gap-2 group/vol">
                  <button onClick={toggleMute} className="text-white hover:text-indigo-400 transition">
                    {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </button>
                  <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-300 flex items-center">
                     <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.1" 
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="h-1 w-20 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                     />
                  </div>
               </div>
            </div>

            <div>
                <button onClick={toggleFullscreen} className="text-white hover:text-indigo-400 transition">
                    {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                </button>
            </div>
         </div>
      </div>
    </div>
  );
};