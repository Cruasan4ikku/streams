function formatMinutes(mins: number) {
  const m = Math.floor(mins);
  const s = Math.round((mins - m) * 60);
  if (m === 0 && s === 0) return '0 min';
  if (m === 0) return `${s} sec`;
  if (s === 0) return `${m} min`;
  return `${m} min ${s} sec`;
}
import React, { useState, useEffect, useMemo } from 'react';
import { AllowedOriginsPaginated } from './AllowedOriginsPaginated.tsx';
import { Users, Video, Trash2, Ban, RefreshCcw, Upload, Activity, Sparkles, ExternalLink, Search, ChevronLeft, ChevronRight, CheckCircle, Code, Check, Copy, Edit2, FileVideo, Filter, Globe, Clock, Trophy, Lock, Info, X, Calendar, CreditCard, Shield, List } from 'lucide-react';
import { Button } from '../ui/Button';
import { ApiService } from '../../services/api';
import { TrackingService } from '../../services/trackingService';
import { CloudflareService } from '../../services/cloudflareService';
import { User as UserType, Video as VideoType, UserStatus, DailyStat, SubscriptionPlan } from '../../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { generateAdminReport } from '../../services/geminiService';
import { VideoPlayer } from '../ui/VideoPlayer';

type StatPeriod = 'day' | 'week' | 'month';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'videos' | 'stats'>('stats');
  const [users, setUsers] = useState<UserType[]>([]);
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [stats, setStats] = useState<DailyStat[]>([]);
  const [aiReport, setAiReport] = useState<string>("");
  const [generatingReport, setGeneratingReport] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Stats Filtering
  const [selectedPeriod, setSelectedPeriod] = useState<StatPeriod>('month');
  
  // Stats Pagination (List View)
  const [statsPage, setStatsPage] = useState(1);
  const STATS_PER_PAGE = 20;

  // CloudFlare Analytics
  const [cfAnalytics, setCfAnalytics] = useState<any[]>([]);
  const [isLoadingCf, setIsLoadingCf] = useState(false);
  const [cfAsStats, setCfAsStats] = useState<DailyStat[]>([]);
  const [distributionPeriod, setDistributionPeriod] = useState<StatPeriod>('month');
  const [cfPeriod, setCfPeriod] = useState<StatPeriod>('month');

  // Video Pagination
  const [videoPage, setVideoPage] = useState(1);
  const [totalVideos, setTotalVideos] = useState(0);
  const VIDEOS_PER_PAGE = 20; 

  // User Pagination & Filtering
  const [userPage, setUserPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const USERS_PER_PAGE = 20; 
  
  // User Filter States
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'ALL' | UserStatus>('ALL');
  const [userPlanFilter, setUserPlanFilter] = useState<'ALL' | SubscriptionPlan>('ALL');

  // Video Upload State
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // Video Edit State
  const [editingVideo, setEditingVideo] = useState<VideoType | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSelectedUsers, setEditSelectedUsers] = useState<string[]>([]);
  const [editClientFilter, setEditClientFilter] = useState('');

  // User View State
  const [viewingUser, setViewingUser] = useState<UserType | null>(null);

  // Integration Modal State
  const [integrationVideo, setIntegrationVideo] = useState<VideoType | null>(null);
  const [integrationCode, setIntegrationCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Full User List for Dropdowns (Fetched once)
  const [allUsers, setAllUsers] = useState<UserType[]>([]);

  // All Videos (Fetched once for analytics)
  const [allVideos, setAllVideos] = useState<VideoType[]>([]);

  // Originals Directory: filter all originals
  const originalVideos = useMemo(() => {
    return allVideos.filter(v => v.isOriginal);
  }, [allVideos]);

  // Helper to get original video title by id
  const getOriginalTitle = (originalId?: string) => {
    if (!originalId) return '-';
    const orig = allVideos.find(v => v.id === originalId);
    return orig ? orig.title : originalId;
  };

  const getDateRange = (period: StatPeriod) => {
    const end = new Date();
    const start = new Date();
    if (selectedPeriod === 'day') {
    } else if (selectedPeriod === 'week') {
        start.setDate(end.getDate() - 7);
    } else if (selectedPeriod === 'month') {
        start.setDate(end.getDate() - 30); 
        start.setFullYear(end.getFullYear() - 1);
    }
    return { 
        start: start.toISOString().split('T')[0], 
        end: end.toISOString().split('T')[0] 
    };
  };

  // Calculate Dates based on Period
  const dateRange = useMemo(() => {
    const end = new Date();
    const start = new Date();

    if (selectedPeriod === 'day') {
    } else if (selectedPeriod === 'week') {
        start.setDate(end.getDate() - 7);
    } else if (selectedPeriod === 'month') {
        start.setDate(end.getDate() - 30); 
        start.setFullYear(end.getFullYear() - 1);
    }

    return { 
        start: start.toISOString().split('T')[0], 
        end: end.toISOString().split('T')[0] 
    };
  }, [selectedPeriod]);

  useEffect(() => {
    refreshData();
  }, [videoPage, userPage, userSearch, userStatusFilter, userPlanFilter, selectedPeriod]);

  // Load all users for dropdowns
  useEffect(() => {
      ApiService.getAllUsers().then(setAllUsers).catch(console.error);
  }, []);

  // Fetch CF analytics when period changes or when allVideos is loaded
  useEffect(() => {
    if (allVideos.length > 0) {
      fetchCfAnalytics();
    }
  }, [cfPeriod, allVideos]);

  // Fetch all videos from all pages at once for analytics
  useEffect(() => {
    const fetchAllVideos = async () => {
      let all = [];
      let page = 1;
      let total = 0;
      const perPage = 100;
      do {
        const res = await ApiService.getVideos(page, perPage);
        if (res && Array.isArray(res.data)) {
          all = all.concat(res.data);
          total = res.total || 0;
        }
        page++;
      } while (all.length < total && total > 0);
      setAllVideos(all);
      console.log('allVideos loaded:', all);
    };
    fetchAllVideos();
  }, []);

  const refreshData = async () => {
    try {
    // 1) Paginated users (you can keep this if other parts need it)
      const userData = await ApiService.getUsersPaginated(userPage, USERS_PER_PAGE, {
      search: userSearch,
      status: userStatusFilter === 'ALL' ? undefined : userStatusFilter,
      plan: userPlanFilter === 'ALL' ? undefined : userPlanFilter,
    });
      setUsers(userData.data);
      setTotalUsers(userData.total);

    // 2) Full list for Clients + dropdowns
      const all = await ApiService.getAllUsers();
      setAllUsers(all);

    // 3) Videos + stats (unchanged)
      const videoData = await ApiService.getVideos(videoPage, VIDEOS_PER_PAGE);
      setVideos(videoData.data);
      setTotalVideos(videoData.total);

      setIsLoadingStats(true);
      const statData = await ApiService.getStats(undefined, dateRange.start, dateRange.end);
      statData.sort((a, b) => b.date.localeCompare(a.date));
      setStats(statData);
      setStatsPage(1);
      setIsLoadingStats(false);
    } catch (e) {
      console.error('Error refreshing data', e);
    }
  };

  const fetchCfAnalytics = async (videosToUse?: VideoType[]) => {
    setIsLoadingCf(true);
    try {
      const { start, end } = getDateRange(cfPeriod);
      const data = await CloudflareService.getVideoAnalytics(start, end);
      setCfAnalytics(data);

      // Use provided videos or fallback to allVideos
      const videoList = videosToUse && videosToUse.length > 0 ? videosToUse : allVideos;

      // Map Cloudflare items to DailyStat entries for display, distributed across sites
      const mapped: DailyStat[] = [];
      (data || []).forEach((item: any) => {
        const uid = item?.dimensions?.uid ?? item?.videoId ?? item?.uid ?? 'unknown-uid';
        const totalMinutes = Number(item?.sum?.minutesViewed ?? item?.sum?.timeViewedMinutes ?? item?.minutes ?? 0);
        const video = videoList.find(v => v.cfUid === uid);
        if (video && video.allowedOrigins.length > 0) {
          const minutesPerSite = totalMinutes / video.allowedOrigins.length;
          video.allowedOrigins.forEach(origin => {
            mapped.push({
              date: start,
              minutes: minutesPerSite,
              site: origin,
              videoId: video.id
            });
          });
        }
      });
      setCfAsStats(mapped);
    } catch (e) {
      console.error("Failed to load CloudFlare analytics", e);
      alert("Failed to load CloudFlare analytics");
    }
    setIsLoadingCf(false);
  };

  const perSiteCf = useMemo(() => {
    const siteMap: Record<string, number> = {};
    cfAnalytics.forEach(item => {
      const uid = item?.dimensions?.uid ?? item?.videoId ?? item?.uid;
      const minutes = Number(item?.sum?.minutesViewed ?? item?.sum?.timeViewedMinutes ?? item?.minutes ?? 0);
      const video = allVideos.find(v => v.cfUid === uid);
      if (video && video.allowedOrigins.length > 0) {
        const minutesPerSite = minutes / video.allowedOrigins.length;
        video.allowedOrigins.forEach(origin => {
          siteMap[origin] = (siteMap[origin] || 0) + minutesPerSite;
        });
      }
    });
    return Object.entries(siteMap).map(([site, minutes]) => ({ site, minutes })).sort((a, b) => b.minutes - a.minutes);
  }, [cfAnalytics, allVideos]);

  // Compute totals from distributed Cloudflare analytics
  const totalCfMinutes = useMemo(() => {
    return perSiteCf.reduce((sum, item) => sum + item.minutes, 0);
  }, [perSiteCf]);

  // Aggregate internal stats by origin/site for distribution (uses `stats` state populated by refreshData)
  const distributionBySite = useMemo(() => {
    const { start, end } = getDateRange(distributionPeriod);
    const filtered = stats.filter(s => s.date >= start && s.date <= end);
    const map: Record<string, number> = {};
    filtered.forEach(s => {
      const site = s.site || 'Direct';
      map[site] = (map[site] || 0) + (Number(s.minutes) || 0);
    });
    const rows = Object.keys(map).map(site => ({ site, minutes: map[site] }));
    rows.sort((a, b) => b.minutes - a.minutes);
    const total = rows.reduce((sum, r) => sum + r.minutes, 0);
    return { rows, total };
  }, [stats, distributionPeriod]);

  // Handler for toggling user status (Ban/Unban)
  const handleToggleStatus = async (id: string, currentStatus: UserStatus, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus = currentStatus === UserStatus.ACTIVE ? UserStatus.BLOCKED : UserStatus.ACTIVE;
    await ApiService.updateUser(id, { status: newStatus });
    refreshData();
  };

  const handleDeleteUser = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (window.confirm("Are you sure you want to permanently delete this user?")) {
        await ApiService.deleteUser(id);
        refreshData();
    }
  };

  const handleCancelSub = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const result = await ApiService.cancelSubscription(id);
    alert(result.message);
    refreshData();
  };

  const handleViewUser = (user: UserType, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      setViewingUser(user);
  };

  const handleDeleteVideo = async (id: string) => {
    if(window.confirm("Delete this video permanently?")) {
        await ApiService.deleteVideo(id);
        refreshData();
    }
  }

  // Edit Video Logic
  const handleEditVideo = (video: VideoType) => {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditSelectedUsers(video.allowedUserIds);
    setEditClientFilter('');
  };

  const handleSaveVideoChanges = async () => {
    if (!editingVideo) return;
    await ApiService.updateVideo(editingVideo.id, {
        title: editTitle,
        allowedUserIds: editSelectedUsers
    });
    setEditingVideo(null);
    refreshData();
    alert("Video metadata updated successfully.");
  };

  // Handler to show Integration Code Modal
  const handleShowIntegration = async (video: VideoType) => {
    try {
        // Use the first allowed user for the session (or prompt user to select)
        const selectedUserId = video.allowedUserIds.length > 0 ? video.allowedUserIds[0] : 'u1'; // Fallback to 'u1' if none
        const session = await TrackingService.generateSession(selectedUserId, video.id);
        const code = TrackingService.getIntegrationCode(session.token_id);
        setIntegrationVideo(video);
        setIntegrationCode(code);
        setCopiedCode(false);
    } catch (e) {
        console.error(e);
        alert("Could not generate integration code. Ensure backend is running and video has allowed users.");
    }
  };

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(integrationCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleUploadVideo = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!uploadFile) {
    alert("Please choose a video file.");
    return;
  }

  // Validate file type
  if (!uploadFile.type.startsWith('video/')) {
    alert("Please select a valid video file.");
    return;
  }

  if (selectedUsers.length === 0) {
    alert("Please select at least one client to grant access to this video.");
    return;
  }

const formData = new FormData();
formData.append('file', uploadFile);

  setIsUploading(true);

  try {
    // 1) Ask your backend for a real Cloudflare direct-upload URL
    const { uploadUrl, uid } = await ApiService.getDirectUploadUrl(newVideoTitle);

    // 2) Upload the file from the browser directly to Cloudflare
    const cfRes = await fetch(uploadUrl, {
        method: 'POST',
        body: formData, // no headers at all
    });

    if (!cfRes.ok) {
        const text = await cfRes.text();
        throw new Error(`Upload failed: ${cfRes.status} ${text}`);
    }

    console.log("Uploaded video UID:", uid);

    // 3) Register the video in your DB, locked to selected users
    await ApiService.addVideo({
      title: newVideoTitle,
      cfUid: uid,
      accessType: 'RESTRICTED',
      allowedUserIds: selectedUsers,
    });

    setNewVideoTitle('');
    setSelectedUsers([]);
    setUploadFile(null);
    alert("Video uploaded to Cloudflare and locked to selected domains.");
    await refreshData();
    setActiveTab('videos');
  } catch (err) {
    console.error(err);
    alert("Upload to Cloudflare failed. Check console/backend logs.");
  } finally {
    setIsUploading(false);
  }
};

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    const report = await generateAdminReport(stats, users);
    setAiReport(report);
    setGeneratingReport(false);
  };

  const timeAgo = (dateString?: string) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    if (seconds < 10) return "just now";
    return Math.floor(seconds) + "s ago";
  };

  // Chart helpers
  const uniqueSites = useMemo(() => {
     const sites = new Set<string>();
     const combined = [...stats, ...cfAsStats];
     combined.forEach(s => {
       const key = s.site ? s.site.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'Direct';
       sites.add(key);
     });
     return Array.from(sites).sort();
  }, [stats]);

  const chartData = useMemo(() => {
    const grouped: Record<string, {date: string, [key: string]: any}> = {};
    let curr = new Date(dateRange.start);
    const last = new Date(dateRange.end);
    
    if (curr > last) return [];

    while (curr <= last) {
        const dStr = curr.toISOString().split('T')[0];
        grouped[dStr] = { date: dStr };
        uniqueSites.forEach(site => grouped[dStr][site] = 0);
        curr.setDate(curr.getDate() + 1);
    }

    const combined = [...stats, ...cfAsStats];
    combined.forEach(s => {
      if (!grouped[s.date]) return;
      const key = s.site ? s.site.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'Direct';
      grouped[s.date][key] = (grouped[s.date][key] || 0) + s.minutes;
    });

    return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
  }, [stats, uniqueSites, dateRange]);


    // Show analytics for all pages (not paginated)
    const allStats = useMemo(() => {
      return [...stats, ...cfAsStats].sort((a,b) => b.date.localeCompare(a.date));
    }, [stats, cfAsStats]);

  // Top Content Calculation (use all videos, not just current page)
  const topContent = useMemo(() => {
    const vidStats = new Map<string, number>();
    const combined = [...stats, ...cfAsStats];
    combined.forEach(s => {
      if (s.videoId) vidStats.set(s.videoId, (vidStats.get(s.videoId) || 0) + s.minutes);
    });

    // Use all videos from all pages (fetched once in useEffect)
    const allVideoList = Array.isArray(allVideos) && allVideos.length > 0 ? allVideos : [];

    return Array.from(vidStats.entries())
      .map(([vid, mins]) => {
        const vObj = allVideoList.find(v => v.id === vid);
        return {
          id: vid,
          title: vObj?.title || vid,
          minutes: mins
        };
      })
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 5);
  }, [stats, cfAsStats, allVideos]);


  const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#06b6d4'];
  const totalVideoPages = Math.ceil(totalVideos / VIDEOS_PER_PAGE);
  const totalUserPages = Math.ceil(totalUsers / USERS_PER_PAGE);
  
  const filteredUsers = useMemo(() => {
  const q = userSearch.trim().toLowerCase();

    return allUsers.filter((u) => {
      // search by name, email, id
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q);

      const matchesStatus =
        userStatusFilter === 'ALL' || u.status === userStatusFilter;

      const matchesPlan =
        userPlanFilter === 'ALL' || u.plan === userPlanFilter;

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [allUsers, userSearch, userStatusFilter, userPlanFilter]);

  const userUsage = useMemo(() => {
    const usageMap: Record<string, number> = {};
    stats.forEach(stat => {
      if (stat.site) {
        usageMap[stat.site] = (usageMap[stat.site] || 0) + stat.minutes;
      }
    });
    return usageMap;
  }, [stats]);

  const getVideoTitle = (id?: string) => {
      if(!id) return '-';
      return videos.find(v => v.id === id)?.title || id;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Admin Console</h1>
        <div className="flex space-x-2 bg-slate-100 p-1 rounded-lg self-start">
          <button onClick={() => setActiveTab('stats')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'stats' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
            <div className="flex items-center gap-2"><Activity size={16} /> Analytics</div>
          </button>
          <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
            <div className="flex items-center gap-2"><Users size={16} /> Clients</div>
          </button>
          <button onClick={() => setActiveTab('videos')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'videos' ? 'bg-white shadow text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>
            <div className="flex items-center gap-2"><Video size={16} /> Videos</div>
          </button>
        </div>
      </div>

      {/* Viewing User Details Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
                        <Users size={20} className="text-indigo-600" /> Client Details
                    </h3>
                    <button onClick={() => setViewingUser(null)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6 space-y-6 overflow-y-auto max-h-[80vh]">
                    <div className="flex items-start gap-4">
                        <div className="h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-2xl">
                            {viewingUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{viewingUser.name}</h2>
                            <p className="text-sm text-slate-500">{viewingUser.email}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${viewingUser.status === UserStatus.ACTIVE ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {viewingUser.status}
                                </span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                    {viewingUser.role}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                            <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><CreditCard size={12}/> Plan</div>
                            <div className="font-semibold text-slate-900">{viewingUser.plan}</div>
                         </div>
                         <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                            <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Activity size={12}/> Usage</div>
                            <div className="font-semibold text-slate-900">{viewingUser.usageMinutes} mins</div>
                         </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Authentication</label>
                            <div className="flex items-center gap-2 text-sm text-slate-700">
                                <Shield size={16} className="text-slate-400" />
                                Provider: {viewingUser.provider}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                                <Code size={16} className="text-slate-400" />
                                User ID: <span className="font-mono text-xs bg-slate-100 px-1 rounded">{viewingUser.id}</span>
                            </div>
                        </div>

                        <div>
                             <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Domain Configuration</label>
                             <div className="flex items-center gap-2 text-sm text-slate-700">
                                <Globe size={16} className="text-slate-400" />
                                {viewingUser.websiteUrl ? (
                                    <a href={viewingUser.websiteUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                                        {viewingUser.websiteUrl}
                                    </a>
                                ) : (
                                    <span className="text-slate-400 italic">No origin configured</span>
                                )}
                             </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Activity Timeline</label>
                            <div className="flex items-center gap-2 text-sm text-slate-700">
                                <Calendar size={16} className="text-slate-400" />
                                Billing Start: {new Date(viewingUser.billingCycleStart).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                                <Clock size={16} className="text-slate-400" />
                                Last Active: {viewingUser.lastActive ? new Date(viewingUser.lastActive).toLocaleString() : 'Never'}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                    <Button variant="secondary" onClick={() => setViewingUser(null)}>Close Details</Button>
                </div>
            </div>
        </div>
      )}

      {/* Edit Video Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
                        <Edit2 size={20} className="text-indigo-600" /> Edit Video
                    </h3>
                    <button onClick={() => setEditingVideo(null)} className="text-slate-400 hover:text-slate-600">Close</button>
                </div>
                <div className="p-6 overflow-y-auto space-y-4">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Video Preview</label>
                        <div className="aspect-video rounded-lg overflow-hidden bg-black shadow-md">
                            <VideoPlayer 
                                src={editingVideo.localUrl || editingVideo.playbackUrl || ""}
                                title={editingVideo.title}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Video Title</label>
                        <input 
                            type="text" 
                            className="w-full rounded-md border border-slate-300 px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                        />
                    </div>

                    <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-slate-700 flex items-center gap-2">
                                <Lock size={14} className="text-indigo-600"/> Authorized Clients
                            </label>
                            <div className="relative">
                                <Search size={12} className="absolute left-2 top-1.5 text-slate-400"/>
                                <input 
                                    type="text" 
                                    placeholder="Filter clients..." 
                                    className="pl-6 pr-2 py-1 text-xs border border-slate-300 rounded-md w-40 focus:ring-1 focus:ring-indigo-500"
                                    value={editClientFilter}
                                    onChange={(e) => setEditClientFilter(e.target.value)}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">Select which clients can stream this video. Access is strictly limited to their configured domains.</p>
                        <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                            {allUsers
                                .filter(u => u.role !== 'ADMIN')
                                .filter(u => 
                                    u.name.toLowerCase().includes(editClientFilter.toLowerCase()) || 
                                    u.email.toLowerCase().includes(editClientFilter.toLowerCase()) ||
                                    (u.websiteUrl && u.websiteUrl.toLowerCase().includes(editClientFilter.toLowerCase()))
                                )
                                .map(user => (
                                <label key={user.id} className="flex items-center space-x-3 p-2 hover:bg-white hover:shadow-sm rounded border border-transparent hover:border-slate-200 transition-all cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={editSelectedUsers.includes(user.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) setEditSelectedUsers([...editSelectedUsers, user.id]);
                                            else setEditSelectedUsers(editSelectedUsers.filter(id => id !== user.id));
                                        }}
                                        className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                    />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-medium text-slate-700">{user.name}</span>
                                            <span className="text-[10px] text-slate-400">{user.email}</span>
                                        </div>
                                        <div className="text-xs flex items-center gap-1.5 mt-0.5">
                                            {user.websiteUrl ? (
                                                <>
                                                    <Globe size={12} className="text-indigo-400" />
                                                    <span className="text-indigo-700 font-mono bg-indigo-50 px-1.5 py-0.5 rounded">{user.websiteUrl}</span>
                                                </>
                                            ) : (
                                                <span className="text-amber-600 text-[10px] bg-amber-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                    No Origin Configured
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <Button variant="secondary" onClick={() => setEditingVideo(null)}>Cancel</Button>
                    <Button onClick={handleSaveVideoChanges}>Save Changes</Button>
                </div>
            </div>
        </div>
      )}

      {/* Integration Modal */}
      {integrationVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
                        <Code size={20} className="text-indigo-600" />
                        Partner Integration: <span className="font-normal text-slate-600">{integrationVideo.title}</span>
                    </h3>
                    <button onClick={() => setIntegrationVideo(null)} className="text-slate-400 hover:text-slate-600">Close</button>
                </div>
                
                <div className="p-6 overflow-y-auto">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-slate-900 mb-2">1. Architecture Overview</h4>
                        <ul className="list-disc list-inside text-sm text-slate-600 space-y-1 ml-2">
                            <li><strong>Token ID:</strong> Unique identifier for this specific streaming session.</li>
                            <li><strong>Backend Endpoint:</strong> Receives telemetry (play, pause, ended, timeupdate).</li>
                            <li><strong>Heartbeat:</strong> Sends <code>timeupdate</code> every 10s to calculate viewing minutes.</li>
                        </ul>
                    </div>

                    <div className="mb-2 flex justify-between items-center">
                         <h4 className="text-sm font-bold text-slate-900">2. JavaScript Tracking Code</h4>
                         <Button size="sm" variant="outline" onClick={copyCodeToClipboard} className="gap-2">
                            {copiedCode ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                            {copiedCode ? 'Copied' : 'Copy Code'}
                         </Button>
                    </div>
                    <div className="relative group">
                        <pre className="bg-slate-900 text-slate-300 p-4 rounded-lg text-xs font-mono overflow-x-auto border border-slate-700">
                            {integrationCode}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Stats Tab */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 text-sm font-medium">Total Clients</h3>
                <p className="text-3xl font-bold text-slate-900 mt-2">{allUsers.length}</p>
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 text-sm font-medium">Video Library</h3>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalVideos} <span className="text-sm font-normal text-slate-400">files</span></p>
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 text-sm font-medium">Delivered (Selected Period)</h3>
                <p className="text-3xl font-bold text-indigo-600 mt-2">
                    {isLoadingStats ? '...' : stats.reduce((acc, s) => acc + s.minutes, 0).toLocaleString()} <span className="text-sm font-normal text-slate-400">mins</span>
                </p>
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 min-w-0 flex flex-col">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                    <h3 className="text-lg font-semibold text-slate-900">CloudFlare Analytics</h3>
                </div>

                <div className="space-y-4 mt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-500">CloudFlare Delivered (Selected Period)</div>
                      <div className="text-2xl font-bold text-indigo-600">
                        {isLoadingStats ? '...' : stats.filter(s => s.date >= dateRange.start && s.date <= dateRange.end).reduce((acc, s) => acc + s.minutes, 0).toLocaleString()} <span className="text-sm font-normal text-slate-400">mins</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button onClick={() => { setCfPeriod('day'); setSelectedPeriod('day'); }} className={`px-2 py-1 text-xs rounded ${cfPeriod==='day'?'bg-indigo-600 text-white':'text-slate-500 hover:text-slate-900'}`}>Day</button>
                      <button onClick={() => { setCfPeriod('week'); setSelectedPeriod('week'); }} className={`px-2 py-1 text-xs rounded ${cfPeriod==='week'?'bg-indigo-600 text-white':'text-slate-500 hover:text-slate-900'}`}>Week</button>
                      <button onClick={() => { setCfPeriod('month'); setSelectedPeriod('month'); }} className={`px-2 py-1 text-xs rounded ${cfPeriod==='month'?'bg-indigo-600 text-white':'text-slate-500 hover:text-slate-900'}`}>Month</button>
                    </div>
                    <button 
                      onClick={() => fetchCfAnalytics(allVideos)} 
                      disabled={isLoadingCf}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm"
                    >
                      {isLoadingCf ? 'Loading...' : 'Fetch CF Data'}
                    </button>
                  </div>

                  <div className="overflow-x-auto border rounded">
                    <table className="min-w-full text-sm text-left text-slate-600">
                      <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2">Site / Origin</th>
                          <th className="px-4 py-2 text-right">Minutes Viewed</th>
                        </tr>
                      </thead>
                      <tbody>
                        {perSiteCf.map((row, i) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="px-4 py-2 truncate max-w-[300px]">{row.site}</td>
                            <td className="px-4 py-2 text-right font-bold text-indigo-600">{formatMinutes(row.minutes)}</td>
                          </tr>
                        ))}
                        {perSiteCf.length === 0 && (
                          <tr><td colSpan={2} className="px-4 py-4 text-center text-slate-400">No CloudFlare data loaded. Click "Fetch CF Data" to load.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* detailed analytics list */}
                <div className="mt-8 border-t border-slate-100 pt-6">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2"><List size={16}/> Detailed Log</h4>
                      {/* Pagination removed: analytics now show all pages */}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-xs text-left text-slate-600">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                          <tr>
                            <th className="px-3 py-2">Video Title</th>
                            <th className="px-3 py-2">Client Name</th>
                            <th className="px-3 py-2">Total Views</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(() => {
                            // Group allStats by videoId + clientId (all pages)
                            const grouped: { [key: string]: { videoId: string, client: any, minutes: number } } = {};
                            allStats.forEach(s => {
                              // Always use allVideos for analytics if available, fallback to videos only if allVideos is empty
                              const videoList = Array.isArray(allVideos) && allVideos.length > 0 ? allVideos : videos;
                              const video = videoList.find(v => v.id === s.videoId);
                              if (!video) return;
                              const clients = allUsers.filter(u => video.allowedUserIds?.includes(u.id));
                              clients.forEach(client => {
                                if (s.site !== client.websiteUrl) return;
                                const key = `${s.videoId}-${client.id}`;
                                if (!grouped[key]) {
                                  grouped[key] = { videoId: s.videoId, client, minutes: 0 };
                                }
                                grouped[key].minutes += s.minutes;
                              });
                            });
                            const rows: { videoId: string, client: any, minutes: number }[] = Object.values(grouped);
                            if (rows.length === 0) {
                              return <tr><td colSpan={3} className="px-3 py-4 text-center text-slate-400">No data for this period</td></tr>;
                            }
                            return rows.map((row, idx) => (
                              <tr key={`${row.videoId}-${row.client.id}-${idx}`}> 
                                <td className="px-3 py-2">{getVideoTitle(row.videoId)}</td>
                                <td className="px-3 py-2">
                                  <button className="text-indigo-600 hover:underline" onClick={() => handleViewUser(row.client)}>{row.client.name}</button>
                                </td>
                                <td className="px-3 py-2">{formatMinutes(row.minutes)}</td>
                              </tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                </div>
              </div>

              {/* Top Videos Sidebar */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <Trophy size={18} className="text-amber-500" /> Top Content
                  </h3>
                  <div className="space-y-4">
                        {topContent.length > 0 ? topContent.map((vid, idx) => (
                          <div key={idx} className="flex items-center gap-3 pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                             <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0">
                               {idx + 1}
                             </div>
                             <div className="flex-1 min-w-0">
                               <div className="text-sm font-medium text-slate-900 truncate">{vid.title}</div>
                               <div className="text-xs text-slate-400 font-mono mt-0.5">{vid.id}</div>
                             </div>
                             <div className="text-sm font-bold text-indigo-600">
                               {formatMinutes(vid.minutes)}
                             </div>
                          </div>
                        )) : (
                          <div className="text-sm text-slate-400 text-center py-4">No data available</div>
                        )}
                  </div>
              </div>
          </div>

        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <>
            {/* Filter Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-4 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between gap-4">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search clients by name, email or ID..." 
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-shadow"
                        value={userSearch}
                        onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                    />
                </div>
                
                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                   <select
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 bg-white cursor-pointer"
                      value={userStatusFilter}
                      onChange={(e) => { setUserStatusFilter(e.target.value as any); setUserPage(1); }}
                   >
                      <option value="ALL">All Status</option>
                      <option value={UserStatus.ACTIVE}>Active</option>
                      <option value={UserStatus.BLOCKED}>Blocked</option>
                   </select>

                   <select
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 bg-white cursor-pointer"
                        value={userPlanFilter}
                        onChange={(e) => { setUserPlanFilter(e.target.value as any); setUserPage(1); }}
                   >
                        <option value="ALL">All Plans</option>
                        <option value={SubscriptionPlan.FREE}>Free</option>
                        <option value={SubscriptionPlan.BASIC}>Basic</option>
                        <option value={SubscriptionPlan.PRO}>Pro</option>
                    </select>
                </div>
            </div>

            <div className="flex justify-between items-center bg-slate-100 p-2 rounded-lg mb-2">
                <div className="text-sm text-slate-600 font-medium">
                    Client List 
                    <span className="font-normal text-slate-500 ml-1">
                        (Showing {users.length} of {totalUsers} results)
                    </span>
                </div>
                <div className="flex gap-2">
                    <button disabled={userPage === 1} onClick={() => setUserPage(p => p - 1)} className="p-1 rounded bg-white hover:bg-slate-200 shadow-sm disabled:opacity-30 transition-colors"><ChevronLeft size={16} /></button>
                    <span className="text-xs text-slate-500 self-center">Page {userPage} of {totalUserPages || 1}</span>
                    <button disabled={userPage >= totalUserPages} onClick={() => setUserPage(p => p + 1)} className="p-1 rounded bg-white hover:bg-slate-200 shadow-sm disabled:opacity-30 transition-colors"><ChevronRight size={16} /></button>
                </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Client Details</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Usage (Current)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Distribution Site</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Last Active</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
  {filteredUsers.length === 0 ? (
    <tr>
      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
        No clients found matching your search criteria.
      </td>
    </tr>
  ) : (
    filteredUsers.map((user) => (
      <tr key={user.id} className="hover:bg-slate-50 transition-colors">
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm font-medium text-slate-900">{user.name}</div>
          <div className="text-sm text-slate-500">{user.email}</div>
          <div className="text-xs text-slate-400 mt-0.5 font-mono">{user.id}</div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span
            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
              user.status === UserStatus.ACTIVE
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {user.status}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
          {/* Show total minutes viewed from stats */}
          {(() => {
            const userVideoIds = videos.filter(v => v.allowedUserIds?.includes(user.id)).map(v => v.id);
            const userMinutes = stats.filter(s => userVideoIds.includes(s.videoId)).reduce((acc, s) => acc + s.minutes, 0);
            return `${userMinutes.toFixed(1)} mins`;
          })()}
          <span className="text-xs text-slate-400">({user.plan})</span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
          {user.websiteUrl ? (
            <a
              href={user.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="text-indigo-600 hover:underline flex items-center gap-1"
            >
              {new URL(user.websiteUrl).hostname} <ExternalLink size={10} />
            </a>
          ) : (
            '-'
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
          <div className="flex items-center gap-1.5">
            <Clock
              size={12}
              className={user.lastActive ? 'text-slate-400' : 'text-slate-200'}
            />
            <span>{timeAgo(user.lastActive)}</span>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
          <button
            onClick={(e) => handleViewUser(user, e)}
            className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-50 rounded transition-colors"
            title="View Details"
          >
            <Info size={18} />
          </button>
          {user.plan !== 'FREE' && (
            <button
              onClick={(e) => handleCancelSub(user.id, e)}
              className="text-orange-600 hover:text-orange-900 p-1 hover:bg-orange-50 rounded transition-colors"
              title="Cancel & Refund"
            >
              <RefreshCcw size={18} />
            </button>
          )}
          <button
            onClick={(e) => handleToggleStatus(user.id, user.status, e)}
            className={`p-1 rounded transition-colors ${
              user.status === UserStatus.BLOCKED
                ? 'text-green-600 hover:text-green-800 hover:bg-green-50'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
            }`}
            title={user.status === UserStatus.BLOCKED ? 'Unban User' : 'Ban User'}
          >
            {user.status === UserStatus.BLOCKED ? (
              <CheckCircle size={18} />
            ) : (
              <Ban size={18} />
            )}
          </button>
          <button
            onClick={(e) => handleDeleteUser(user.id, e)}
            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
                <Trash2 size={18} />
              </button>
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
</div>
  
        </>
      )}

      {/* Videos Tab */}
      {activeTab === 'videos' && (
        <div className="space-y-6">
          {/* Originals Directory */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
            <h3 className="text-base font-semibold text-indigo-700 mb-2 flex items-center gap-2">
              <FileVideo size={18} /> Originals Directory
            </h3>
            <div className="flex flex-wrap gap-2">
              {originalVideos.length === 0 ? (
                <span className="text-xs text-slate-400">No originals found.</span>
              ) : (
                originalVideos.map(orig => (
                  <span key={orig.id} className="px-3 py-1 rounded bg-indigo-50 text-indigo-700 text-xs font-mono border border-indigo-100">
                    {orig.title} <span className="text-slate-400">({orig.id})</span>
                  </span>
                ))
              )}
            </div>
          </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Upload size={20} /> Upload to Cloudflare Stream
                </h3>
                <form onSubmit={handleUploadVideo} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Video Title</label>
                            <input 
                                type="text" 
                                className="w-full rounded-md border border-slate-300 px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                                value={newVideoTitle}
                                onChange={(e) => setNewVideoTitle(e.target.value)}
                                required
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Video File</label>
                            <input 
                                type="file" 
                                accept="video/*"
                                required
                                onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                        </div>
                    </div>
                    
                    <div className="border-t border-slate-100 pt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Access Control</label>
                        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-sm">
                            <Lock size={16} />
                            <span><strong>Strict Mode:</strong> All videos are automatically restricted and domain-locked. Public access is disabled.</span>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Select Authorized Clients</label>
                        <div className="max-h-40 overflow-y-auto space-y-2">
                            {allUsers.filter(u => u.role !== 'ADMIN').map(user => (
                                <label key={user.id} className="flex items-center space-x-3 p-2 hover:bg-slate-100 rounded cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedUsers.includes(user.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) setSelectedUsers([...selectedUsers, user.id]);
                                            else setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                                        }}
                                        className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                    />
                                    <div>
                                        <div className="text-sm font-medium text-slate-700">{user.name}</div>
                                        <div className="text-xs text-slate-500">{user.websiteUrl || 'No Origin'}</div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex justify-end">
                        <Button type="submit" disabled={!newVideoTitle || isUploading || !uploadFile} loading={isUploading}>
                            {isUploading ? 'Uploading to Cloudflare...' : 'Upload & Lock'}
                        </Button>
                    </div>
                </form>
            </div>

            <div className="flex justify-between items-center bg-slate-100 p-2 rounded-lg mb-2">
                 <div className="text-sm text-slate-600 font-medium">Video Library ({totalVideos} total)</div>
                 <div className="flex gap-2">
                    <button disabled={videoPage === 1} onClick={() => setVideoPage(p => p - 1)} className="p-1 rounded bg-white hover:bg-slate-200 shadow-sm disabled:opacity-30"><ChevronLeft size={16} /></button>
                    <span className="text-xs text-slate-500 self-center">Page {videoPage} of {totalVideoPages || 1}</span>
                    <button disabled={videoPage >= totalVideoPages} onClick={() => setVideoPage(p => p + 1)} className="p-1 rounded bg-white hover:bg-slate-200 shadow-sm disabled:opacity-30"><ChevronRight size={16} /></button>
                 </div>
            </div>

            <div className="grid gap-4">
              {videos.map(video => (
                <div key={video.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center">
                  <div className="flex gap-4">
                    <div className="w-32 h-20 bg-slate-100 rounded overflow-hidden flex-shrink-0">
                      <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                        {video.title}
                        {video.isOriginal ? (
                        <span className="ml-2 px-2 py-0.5 rounded bg-green-50 text-green-700 text-xs border border-green-100">Original</span>
                        ) : (
                        <span className="ml-2 px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs border border-blue-100">Copy</span>
                        )}
                      </h4>
                      {!video.isOriginal && video.originalId && (
                        <div className="text-xs text-slate-500 mt-1">
                        <span>Copy of: <span className="font-mono text-indigo-700">{getOriginalTitle(video.originalId)}</span></span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-400 font-mono">{video.cfUid}</span>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                         <strong>Allowed Origins:</strong>
                         <AllowedOriginsPaginated videoId={video.cfUid || video.id} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 md:mt-0 flex items-center gap-4">
                    <div className="text-right mr-4">
                      <span className="block text-xs text-slate-400">Total Streamed</span>
                      <span className="font-medium text-slate-700">
                        {isLoadingStats ? (
                          <span className="animate-pulse text-slate-400">...</span>
                        ) : (
                          `${stats.filter(s => s.videoId === video.id).reduce((acc, s) => acc + s.minutes, 0).toFixed(1)} mins`
                        )}
                      </span>
                    </div>
                    <Button variant="outline" size="sm" className="mr-2 text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => handleEditVideo(video)}>
                      <Edit2 size={16} />
                    </Button>
                    <Button variant="outline" size="sm" className="mr-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50" onClick={() => handleShowIntegration(video)}>
                      <Code size={16} />
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDeleteVideo(video.id)}>
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
        </div>
      )}
    </div>
  );
};
