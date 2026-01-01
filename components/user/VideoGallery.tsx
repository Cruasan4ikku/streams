import React, { useState, useEffect, useRef } from 'react';
import { Video } from '../../types';
import { ApiService } from '../../services/api';
import { VideoPlayer } from '../ui/VideoPlayer';
import { TrackingService } from '../../services/trackingService';
import { Play, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';

interface VideoGalleryProps {
  currentUser: { id: string; plan: string; websiteUrl?: string };
}

export const VideoGallery: React.FC<VideoGalleryProps> = ({ currentUser }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [totalVideos, setTotalVideos] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [playingVideo, setPlayingVideo] = useState<{url: string, title: string, tokenId?: string} | null>(null);
  const [error, setError] = useState<string | null>(null);

  const VIDEOS_PER_PAGE = 12; // Grid layout, more per page

  // Tracking Refs
  const lastTrackTimeRef = useRef<number>(0);

  useEffect(() => {
    fetchVideos();
  }, [currentPage]);

  // Ensure currentPage doesn't exceed available pages
  useEffect(() => {
    const maxPages = Math.ceil(totalVideos / VIDEOS_PER_PAGE);
    if (currentPage > maxPages && maxPages > 0) {
      setCurrentPage(maxPages);
    }
  }, [totalVideos, currentPage]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.getVideos(currentPage, VIDEOS_PER_PAGE, currentUser.id);
      setVideos(response.data);
      setTotalVideos(response.total);
    } catch (err) {
      console.error('Failed to fetch videos:', err);
      setError('Failed to load videos. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayVideo = async (video: Video) => {
    if (currentUser.plan === 'FREE') {
      alert("Please upgrade your subscription to stream content.");
      return;
    }

    try {
      const session = await TrackingService.generateSession(currentUser.id, video.id);
      setPlayingVideo({
        url: session.url,
        title: video.title,
        tokenId: session.token_id
      });
    } catch (err) {
      console.error('Failed to generate session:', err);
      alert("Access Denied: " + (err as Error).message);
    }
  };

  const onPlayerEvent = (event: 'play' | 'pause' | 'timeupdate' | 'ended', currentTime: number) => {
    if (!playingVideo?.tokenId) return;

    const now = Date.now();
    // Throttle timeupdate to every 10s
    if (event === 'timeupdate') {
      if (now - lastTrackTimeRef.current < 10000) return;
      lastTrackTimeRef.current = now;
    }

    TrackingService.trackEvent({
      token_id: playingVideo.tokenId,
      event,
      current_time: currentTime
    });
  };

  const handleImageError = (videoId: string, event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    // Check if it's a 401 or 404
    fetch(img.src, { method: 'HEAD' })
      .then(res => {
        if (res.status === 401) {
          console.error(`Thumbnail for video ${videoId} returned 401 Unauthorized. Signed URL issue?`);
          // Set to a placeholder
          img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDIwMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTIwIiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iNjAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5QTBBRSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VGh1bWJuYWlsIE5vdCBBdmFpbGFibGU8L3RleHQ+Cjwvc3ZnPg==';
        } else if (res.status === 404) {
          console.error(`Thumbnail for video ${videoId} returned 404 Not Found. Video may be deleted.`);
          img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDIwMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTIwIiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iNjAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5QTBBRSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VGh1bWJuYWlsIE5vdCBGb3VuZDwvdGV4dD4KPHRleHQgeD0iMTAwIiB5PSI4MCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEwIiBmaWxsPSIjOTlBMEFBIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5WaWRlbyBtYXkgYmUgZGVsZXRlZDwvdGV4dD4KPC9zdmc+';
        } else {
          // Other error, set generic placeholder
          img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDIwMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTIwIiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iNjAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5QTBBRSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW1hZ2UgRXJyb3I8L3RleHQ+Cjwvc3ZnPg==';
        }
      })
      .catch(() => {
        // Fetch failed, set generic placeholder
        img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDIwMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTIwIiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iNjAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5QTBBRSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW1hZ2UgRXJyb3I8L3RleHQ+Cjwvc3ZnPg==';
      });
  };

  const totalPages = Math.ceil(totalVideos / VIDEOS_PER_PAGE);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading videos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Error Loading Videos</h2>
          <p className="text-slate-600">{error}</p>
          <button
            onClick={fetchVideos}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Video Gallery</h1>
          <p className="text-slate-600">Browse and watch your available videos</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
              {videos.map(video => (
                <div
                  key={video.id}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
                  onClick={() => handlePlayVideo(video)}
                >
                  <div className="aspect-video bg-slate-200 relative overflow-hidden">
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => handleImageError(video.id, e)}
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                        <Play size={32} className="text-slate-400" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <Play size={48} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900 mb-1 line-clamp-2">{video.title}</h3>
                    {/* Removed Restricted/Public yellow box for more space */}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
      </div>

      {/* Video Player Modal */}
      {playingVideo && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-300">
          <div className="absolute top-0 left-0 right-0 p-4 z-10 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
            <div>
              <h2 className="text-white text-lg font-bold">{playingVideo.title}</h2>
              <p className="text-slate-300 text-sm">Streaming via Secure Session</p>
            </div>
            <button
              onClick={() => setPlayingVideo(null)}
              className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="w-full max-w-5xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl">
              <VideoPlayer
                src={playingVideo.url}
                autoPlay
                title={playingVideo.title}
                onTimeUpdate={(t) => onPlayerEvent('timeupdate', t)}
                onPlay={(t) => onPlayerEvent('play', t)}
                onPause={(t) => onPlayerEvent('pause', t)}
                onEnded={(t) => onPlayerEvent('ended', t)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};