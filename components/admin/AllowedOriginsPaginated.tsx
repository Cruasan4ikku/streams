import React, { useState, useEffect } from 'react';

export const AllowedOriginsPaginated: React.FC<{ videoId: string }> = ({ videoId }) => {
  const [origins, setOrigins] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    fetch(`/api/videos/${videoId}/allowed-origins?page=${page}&pageSize=${pageSize}`)
      .then(res => res.json())
      .then(data => {
        if (page === 1) setOrigins(data.origins || []);
        else setOrigins(prev => [...prev, ...(data.origins || [])]);
        setHasMore(data.hasMore);
      })
      .catch(() => setOrigins([]))
      .finally(() => setLoading(false));
  }, [videoId, page, pageSize]);
  if (loading && origins.length === 0) return <span className="ml-2 animate-pulse text-slate-400">Loading...</span>;
  if (origins.length === 0) return <span className="ml-2">None</span>;
  return (
    <span>
      {origins.map((origin, idx) => (
        <span key={origin} className="inline-block mr-2 bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-700 border border-slate-200">{origin}</span>
      ))}
      {hasMore && (
        <button className="ml-2 text-blue-600 underline text-xs" onClick={() => setPage(p => p + 1)} disabled={loading}>
          {loading ? 'Loading...' : 'Show more'}
        </button>
      )}
    </span>
  );
};
