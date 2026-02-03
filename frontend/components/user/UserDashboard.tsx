// Format decimal minutes as 'X min Y sec'
function formatMinutes(mins: number) {
    const m = Math.floor(mins);
    const s = Math.round((mins - m) * 60);
    if (m === 0 && s === 0) return '0 min';
    if (m === 0) return `${s} sec`;
    if (s === 0) return `${m} min`;
    return `${m} min ${s} sec`;
}
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { User, SubscriptionPlan, PLAN_LIMITS, PLAN_PRICES, Video, DailyStat } from '../../types';
import { ApiService } from '../../services/api';
import { TrackingService } from '../../services/trackingService';
import { Button } from '../ui/Button';
import { VideoPlayer } from '../ui/VideoPlayer';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CreditCard, LayoutDashboard, Play, ChevronLeft, ChevronRight, Check, BarChart3, Globe, Shield } from 'lucide-react';
import { VideoGallery } from './VideoGallery';

interface UserDashboardProps {
  currentUser: User;
  onUpdateUser: (user: User) => void;
}

type StatPeriod = 'day' | 'week' | 'month' | 'plan';

export const UserDashboard: React.FC<UserDashboardProps> = ({ currentUser, onUpdateUser }) => {

        // Pagination for traffic sources
        const [trafficPage, setTrafficPage] = useState(1);
        const TRAFFIC_PER_PAGE = 5;
        const [activeTab, setActiveTab] = useState<'dashboard' | 'gallery' | 'profile' | 'subscription'>('dashboard');
        const [websiteUrl, setWebsiteUrl] = useState(currentUser.websiteUrl);

        const [videoPage, setVideoPage] = useState(1);
        const [stats, setStats] = useState<DailyStat[]>([]);
        // Filtered stats by user's allowed origin/domain

        const normalizedWebsite = normalizeDomain(currentUser.websiteUrl);
        const filteredStats = useMemo(() => {
                if (!normalizedWebsite) return stats;
                return stats.filter(s => normalizeDomain(s.site) === normalizedWebsite || normalizeDomain(s.origin) === normalizedWebsite);
        }, [stats, normalizedWebsite]);

        const [userVideos, setUserVideos] = useState<Video[]>(() => {
            const cached = localStorage.getItem(`userVideos_${currentUser.id}`);
            return cached ? JSON.parse(cached) : [];
        });
        const [totalVideos, setTotalVideos] = useState(() => {
            const cached = localStorage.getItem(`userVideosTotal_${currentUser.id}`);
            return cached ? Number(cached) : 0;
        });

        // Reset filter (websiteUrl) when changing page or tab
        useEffect(() => {
            setWebsiteUrl(currentUser.websiteUrl);
        }, [videoPage, activeTab, currentUser.websiteUrl]);
        const ITEMS_PER_PAGE = 5;

        // Statistics Filter State
        const [selectedPeriod, setSelectedPeriod] = useState<StatPeriod>('month');
        const [isLoadingStats, setIsLoadingStats] = useState(false);
        // For plan-wide stats
        const [planStats, setPlanStats] = useState<DailyStat[]>([]);
        const [isLoadingPlanStats, setIsLoadingPlanStats] = useState(false);

        // Modal States
        const [playingVideo, setPlayingVideo] = useState<{url: string, title: string, tokenId?: string} | null>(null);

        // Tracking Refs
        const lastTrackTimeRef = useRef<number>(0);

        // Initial Data Fetch
        useEffect(() => {
            refreshData();
        }, [currentUser.id, videoPage, selectedPeriod]);

    const refreshData = async () => {
        try {
            // 1. Fetch Videos
            const videoData = await ApiService.getVideos(videoPage, ITEMS_PER_PAGE, currentUser.id);
            setUserVideos(videoData.data);
            setTotalVideos(videoData.total);
            // Cache video list and total
            localStorage.setItem(`userVideos_${currentUser.id}`, JSON.stringify(videoData.data));
            localStorage.setItem(`userVideosTotal_${currentUser.id}`, String(videoData.total));

            // 2. Fetch Stats for selected period
            setIsLoadingStats(true);
            const { start, end } = getDateRange(selectedPeriod);
            const statData = await ApiService.getStats(currentUser.id, start, end);
            setStats(statData);
            setIsLoadingStats(false);

            // 3. Fetch Plan-wide stats (since subscription)
            if (selectedPeriod === 'plan' && currentUser.billingCycleStart) {
                setIsLoadingPlanStats(true);
                const planStatData = await ApiService.getStats(currentUser.id, currentUser.billingCycleStart, undefined);
                setPlanStats(planStatData);
                setIsLoadingPlanStats(false);
            }
        } catch (e) {
            console.error("Failed to load dashboard data", e);
        }
    };

  const getDateRange = (period: StatPeriod) => {
      const end = new Date();
      const start = new Date();
      if (period === 'day') {
          // today only
      } else if (period === 'week') {
          start.setDate(end.getDate() - 7);
      } else if (period === 'month') {
          start.setDate(end.getDate() - 30);
      } else if (period === 'plan' && currentUser.billingCycleStart) {
          // Use billingCycleStart as start
          return {
              start: currentUser.billingCycleStart.split('T')[0],
              end: end.toISOString().split('T')[0]
          };
      }
      return {
          start: start.toISOString().split('T')[0],
          end: end.toISOString().split('T')[0]
      };
  };

  // --- Handlers ---

  const handleUpdateUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const updated = await ApiService.updateUser(currentUser.id, { websiteUrl });
        onUpdateUser(updated);
        alert("Domain settings updated.");
    } catch (e) {
        alert("Failed to update domain.");
    }
  };

  const handleUpgrade = async (plan: SubscriptionPlan) => {
    if (confirm(`Upgrade to ${plan}?`)) {
        try {
            const updated = await ApiService.upgradeSubscription(currentUser.id, plan);
            onUpdateUser(updated);
            alert(`Successfully upgraded to ${plan}!`);
        } catch (e) {
            alert("Upgrade failed.");
        }
    }
  };

  const handlePlayVideo = async (video: Video) => {
    if (currentUser.plan === SubscriptionPlan.FREE) {
      alert("Please upgrade your subscription to stream content.");
      setActiveTab('subscription');
      return;
    }

    try {
        // Generate a real session from backend
        const session = await TrackingService.generateSession(currentUser.id, video.id);
        setPlayingVideo({
            url: session.url,
            title: video.title,
            tokenId: session.token_id
        });
    } catch (e) {
        alert("Access Denied: " + (e as Error).message);
    }
  };

  // Player Callbacks (Sending Telemetry to Backend)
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

  // --- Calculations ---
  
  const limit = PLAN_LIMITS[currentUser.plan];
  const usage = stats.reduce((acc, s) => acc + s.minutes, 0);
  const remaining = limit === Infinity ? 'Unlimited' : Math.max(0, limit - usage);
  const progress = limit === 0 ? 100 : Math.min(100, (usage / (limit === Infinity ? 10000 : limit)) * 100);

  const chartData = useMemo(() => {
    const grouped: Record<string, number> = {};
    const { start, end } = getDateRange(selectedPeriod);
    
    // Fill dates
    let curr = new Date(start);
    const last = new Date(end);
    while (curr <= last) {
        grouped[curr.toISOString().split('T')[0]] = 0;
        curr.setDate(curr.getDate() + 1);
    }

    filteredStats.forEach(s => {
        if (grouped[s.date] !== undefined) {
            grouped[s.date] += s.minutes;
        }
    });

    return Object.entries(grouped)
        .map(([date, mins]) => ({ date, minutes: mins }))
        .sort((a, b) => a.date.localeCompare(b.date));
  }, [stats, selectedPeriod]);

  // Traffic Sources
    const trafficSources = useMemo(() => {
            const sources: Record<string, number> = {};
                filteredStats.forEach(s => {
                    const site = s.site || 'Direct';
                    sources[site] = (sources[site] || 0) + s.minutes;
                });
                return Object.entries(sources).sort((a, b) => b[1] - a[1]);
        }, [stats]);

        const paginatedTrafficSources = useMemo(() => {
            const start = (trafficPage - 1) * TRAFFIC_PER_PAGE;
            return trafficSources.slice(start, start + TRAFFIC_PER_PAGE);
        }, [trafficSources, trafficPage]);

        // Helper to normalize domains for comparison
        function normalizeDomain(url?: string) {
            if (!url) return '';
            try {
                return url.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase();
            } catch {
                return url;
            }
        }

  const totalPages = Math.ceil(totalVideos / ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Current Plan</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{currentUser.plan}</h3>
                        </div>
                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                            <CreditCard size={20} />
                        </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                        <div className="bg-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-500">
                        {selectedPeriod === 'plan' ?
                          `${usage} min used since subscription` :
                          `${usage} min used of ${limit === Infinity ? 'Unlimited' : limit} min`}
                    </p>
                </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
             <div>
               <p className="text-slate-500 text-sm font-medium">Traffic (Selected Period)</p>
               <h3 className="text-2xl font-bold text-slate-900 mt-1">
                   {isLoadingStats ? '...' : stats.length === 0 ? <span className="text-xs text-slate-400">No data</span> : formatMinutes(stats.reduce((acc, s) => acc + s.minutes, 0))}
               </h3>
             </div>
             <div className="p-2 bg-green-50 rounded-lg text-green-600">
               <BarChart3 size={20} />
             </div>
          </div>
                    <div className="mt-4 flex gap-2">
                            <button onClick={() => setSelectedPeriod('day')} className={`px-2 py-1 text-xs rounded ${selectedPeriod === 'day' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100'}`}>Day</button>
                            <button onClick={() => setSelectedPeriod('week')} className={`px-2 py-1 text-xs rounded ${selectedPeriod === 'week' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100'}`}>Week</button>
                            <button onClick={() => setSelectedPeriod('month')} className={`px-2 py-1 text-xs rounded ${selectedPeriod === 'month' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100'}`}>Month</button>
                            <button
                                onClick={() => setSelectedPeriod('plan')}
                                className={`px-2 py-1 text-xs rounded ${selectedPeriod === 'plan' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100'}`}
                            >
                                Current Plan
                            </button>
                    </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:border-indigo-300 transition-colors" onClick={() => setActiveTab('profile')}>
           <div className="flex justify-between items-start">
               <div>
                   <p className="text-slate-500 text-sm font-medium">Domain Lock</p>
                   <h3 className="text-lg font-bold text-slate-900 mt-1 truncate max-w-[200px]">
                       {currentUser.websiteUrl || 'Not Configured'}
                   </h3>
                   <p className="text-xs text-slate-400 mt-1">
                       {currentUser.websiteUrl ? 'Active & Protecting' : 'Setup Required'}
                   </p>
               </div>
               <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                   <Shield size={20} />
               </div>
           </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg w-full md:w-auto self-start inline-flex">
          <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
             <div className="flex items-center gap-2"><LayoutDashboard size={16}/> Content & Stats</div>
          </button>
          <button onClick={() => setActiveTab('gallery')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'gallery' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
             <div className="flex items-center gap-2"><Play size={16}/> Video Gallery</div>
          </button>
          <button onClick={() => setActiveTab('profile')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'profile' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
             <div className="flex items-center gap-2"><Shield size={16}/> Security & Domain</div>
          </button>
          <button onClick={() => setActiveTab('subscription')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'subscription' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
             <div className="flex items-center gap-2"><CreditCard size={16}/> Plan</div>
          </button>
      </div>

      {/* Main Content Area */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           
           {/* Chart Section */}
           <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h3 className="text-lg font-bold text-slate-900 mb-6">Streaming Activity</h3>
               <div className="h-[300px] w-full">
                   <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={chartData}>
                           <defs>
                               <linearGradient id="colorMins" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                   <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                               </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} />
                           <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} minTickGap={30} />
                           <YAxis fontSize={12} tickLine={false} axisLine={false} />
                           <Tooltip contentStyle={{borderRadius: '8px'}} />
                           <Area type="monotone" dataKey="minutes" stroke="#6366f1" fillOpacity={1} fill="url(#colorMins)" />
                       </AreaChart>
                   </ResponsiveContainer>
               </div>
               
               {/* Traffic Sources Table */}
               <div className="mt-8">
                   <h4 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2"><Globe size={16}/> Traffic Sources</h4>
                   <div className="overflow-x-auto">
                       <table className="w-full text-sm text-left">
                           <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                               <tr>
                                   <th className="px-4 py-3">Domain</th>
                                   <th className="px-4 py-3 text-right">Minutes</th>
                               </tr>
                           </thead>
                           <tbody>
        {paginatedTrafficSources.map(([site, mins]) => {
            const isUserOrigin = normalizeDomain(site) === normalizeDomain(currentUser.websiteUrl);
            return (
                <tr key={site} className={`border-b last:border-0 hover:bg-slate-50 ${isUserOrigin ? 'bg-indigo-50 font-bold' : ''}`}>
                    <td className="px-4 py-3 font-medium text-slate-700">
                        {site} {isUserOrigin}
                    </td>
                    <td className="px-4 py-3 text-right">{formatMinutes(mins)}</td>
                </tr>
            );
        })}
        {trafficSources.length > trafficPage * TRAFFIC_PER_PAGE && (
            <tr>
                <td colSpan={2} className="px-4 py-2 text-center">
                    <button className="px-3 py-1 text-xs rounded bg-slate-100 hover:bg-indigo-100 text-indigo-700" onClick={() => setTrafficPage(p => p + 1)}>Show more</button>
                </td>
            </tr>
        )}
        {trafficPage > 1 && (
            <tr>
                <td colSpan={2} className="px-4 py-2 text-center">
                    <button className="px-3 py-1 text-xs rounded bg-slate-100 hover:bg-indigo-100 text-indigo-700" onClick={() => setTrafficPage(p => p - 1)}>Show less</button>
                </td>
            </tr>
        )}
                               {trafficSources.length === 0 && (
                                   <tr><td colSpan={2} className="px-4 py-4 text-center text-slate-400">No traffic data for this period</td></tr>
                               )}
                           </tbody>
                       </table>
                   </div>
               </div>
           </div>

           {/* Video Library Sidebar */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
               <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold text-slate-900">Available Content</h3>
                   <span className="text-xs text-slate-500">{totalVideos} videos</span>
               </div>
               
               <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
                   {userVideos.length === 0 ? (
                       <div className="text-center text-slate-400 py-8 text-sm">No videos assigned to your account.</div>
                   ) : (
                       userVideos.map(video => (
                           <div key={video.id} className="group flex gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-all" onClick={() => handlePlayVideo(video)}>
                                                             <div className="w-24 h-16 bg-slate-200 rounded-md overflow-hidden relative flex-shrink-0">
                                                                     {video.thumbnailUrl ? (
                                                                         <img 
                                                                             src={video.thumbnailUrl} 
                                                                             alt="" 
                                                                             className="w-full h-full object-cover" 
                                                                             onError={e => {
                                                                                 const target = e.target as HTMLImageElement;
                                                                                 target.style.display = 'none';
                                                                                 const caption = target.nextElementSibling as HTMLElement;
                                                                                 if (caption) caption.style.display = 'flex';
                                                                             }}
                                                                         />
                                                                     ) : null}
                                                                     <div style={{display: video.thumbnailUrl ? 'none' : 'flex'}} className="absolute inset-0 bg-slate-100 text-slate-500 text-xs items-center justify-center px-2 text-center">
                                                                         Thumbnail unavailable
                                                                     </div>
                                                                     <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                                                             <Play size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
                                                                     </div>
                                                             </div>
                               <div className="flex-1 min-w-0 flex items-center" style={{ minHeight: '4rem' }}>
                                   <h4 className="text-base font-medium text-slate-900 group-hover:text-indigo-600 transition-colors whitespace-normal break-words leading-snug">{video.title}</h4>
                               </div>
                           </div>
                       ))
                   )}
               </div>
               
               {/* Pagination */}
               <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                    <button disabled={videoPage === 1} onClick={() => setVideoPage(p => p - 1)} className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
                    <span className="text-xs text-slate-500">Page {videoPage}</span>
                    <button disabled={videoPage >= totalPages} onClick={() => setVideoPage(p => p + 1)} className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={16} /></button>
               </div>
           </div>
        </div>
      )}

      {/* Video Gallery Tab */}
      {activeTab === 'gallery' && (
        <VideoGallery currentUser={currentUser} />
      )}

      {/* Security Tab (Domain Locking) */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-amber-100 text-amber-600 rounded-full">
                        <Shield size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Domain Locking Configuration</h2>
                        <p className="text-slate-500 text-sm">Strictly enforce where your video content can be streamed.</p>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6 text-sm text-slate-700">
                    <strong>How this works:</strong> Our servers will verify the <code>Origin</code> header of every playback request. 
                    Streaming will <strong>only</strong> succeed if the request originates from the URL configured below. 
                    Direct link sharing or embedding on other sites will result in a 403 Forbidden error.
                </div>

                <form onSubmit={handleUpdateUrl} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Authorized Website URL</label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-2.5 text-slate-400" size={16} />
                            <input 
                                type="url" 
                                value={websiteUrl} 
                                onChange={(e) => setWebsiteUrl(e.target.value)}
                                placeholder="https://your-website.com"
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                required
                            />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Enter the full root URL (e.g., https://my-cinema.com)</p>
                    </div>
                    <div className="flex justify-end pt-4">
                        <Button type="submit">Save Security Settings</Button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Subscription Tab */}
      {activeTab === 'subscription' && (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Upgrade Your Streaming Limits</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[SubscriptionPlan.FREE, SubscriptionPlan.BASIC, SubscriptionPlan.PRO].map(plan => {
                    const isCurrent = currentUser.plan === plan;
                    return (
                        <div key={plan} className={`relative bg-white rounded-xl shadow-sm border ${isCurrent ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-slate-200'} p-6 flex flex-col`}>
                            {isCurrent && <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">CURRENT</div>}
                            <h3 className="text-lg font-bold text-slate-900">{plan}</h3>
                            <div className="mt-4 mb-6">
                                <span className="text-3xl font-bold">${PLAN_PRICES[plan]}</span>
                                <span className="text-slate-500">/mo</span>
                            </div>
                            <ul className="space-y-3 mb-8 flex-1">
                                <li className="flex items-center gap-2 text-sm text-slate-600">
                                    <Check size={16} className="text-green-500"/> 
                                    {PLAN_LIMITS[plan] === 0 ? '20 Mins / Month' : `${PLAN_LIMITS[plan].toLocaleString()} Mins / Month`}
                                </li>
                                <li className="flex items-center gap-2 text-sm text-slate-600">
                                    <Check size={16} className="text-green-500"/> Domain Locking
                                </li>
                                {plan !== SubscriptionPlan.FREE && (
                                    <li className="flex items-center gap-2 text-sm text-slate-600">
                                        <Check size={16} className="text-green-500"/> Priority Support
                                    </li>
                                )}
                            </ul>
                            <Button 
                                variant={isCurrent ? 'outline' : 'primary'} 
                                disabled={isCurrent}
                                onClick={() => handleUpgrade(plan)}
                            >
                                {isCurrent ? 'Active Plan' : 'Upgrade'}
                            </Button>
                        </div>
                    );
                })}
            </div>
        </div>
      )}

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
