import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    FiUsers, FiEye, FiTrendingUp, FiBox, FiBriefcase, FiImage,
    FiAward, FiMessageSquare, FiActivity, FiClock, FiMonitor,
    FiSmartphone, FiTablet, FiGlobe, FiCalendar, FiBarChart2
} from "react-icons/fi";
import { BsGraphUp, BsPeople, BsNewspaper, BsBuilding } from "react-icons/bs";
import { HiOutlineUserGroup } from "react-icons/hi";
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { fetchWrapper } from "../../Utility/fetchWrapper";

const COLORS = ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [trafficData, setTrafficData] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [popularPages, setPopularPages] = useState([]);
    const [contentBreakdown, setContentBreakdown] = useState(null);
    const [timeRange, setTimeRange] = useState(30);

    useEffect(() => {
        fetchDashboardData();
    }, [timeRange]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [statsRes, trafficRes, activityRes, pagesRes, contentRes] = await Promise.all([
                fetchWrapper("/api/v1/content/dashboard/stats", "GET"),
                fetchWrapper(`/api/v1/content/dashboard/traffic?days=${timeRange}`, "GET"),
                fetchWrapper("/api/v1/content/dashboard/recent-activity?limit=10", "GET"),
                fetchWrapper(`/api/v1/content/dashboard/popular-pages?days=${timeRange}`, "GET"),
                fetchWrapper("/api/v1/content/dashboard/content-breakdown", "GET"),
            ]);

            if (statsRes.success) setStats(statsRes.data);
            if (trafficRes.success) setTrafficData(trafficRes.data);
            if (activityRes.success) setRecentActivity(activityRes.data);
            if (pagesRes.success) setPopularPages(pagesRes.data);
            if (contentRes.success) setContentBreakdown(contentRes.data);
        } catch (err) {
            console.log("Error fetching dashboard data:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
        if (num >= 1000) return (num / 1000).toFixed(1) + "K";
        return num?.toString() || "0";
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
    };

    const formatTime = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    };

    const getActionIcon = (action) => {
        switch (action) {
            case "login": return "🔐";
            case "logout": return "🚪";
            case "create": return "➕";
            case "update": return "✏️";
            case "delete": return "🗑️";
            case "upload": return "📤";
            default: return "📝";
        }
    };

    const getActionColor = (action) => {
        switch (action) {
            case "login": return "text-green-600 bg-green-100";
            case "logout": return "text-gray-600 bg-gray-100";
            case "create": return "text-blue-600 bg-blue-100";
            case "update": return "text-yellow-600 bg-yellow-100";
            case "delete": return "text-red-600 bg-red-100";
            case "upload": return "text-purple-600 bg-purple-100";
            default: return "text-gray-600 bg-gray-100";
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                    <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening with your website.</p>
                </div>
                <div className="flex items-center gap-2">
                    <FiCalendar className="text-gray-400" />
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(parseInt(e.target.value))}
                        className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                        <option value={7}>Last 7 days</option>
                        <option value={14}>Last 14 days</option>
                        <option value={30}>Last 30 days</option>
                        <option value={90}>Last 90 days</option>
                    </select>
                </div>
            </div>

            {/* Traffic Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-linear-to-br from-pink-500 to-rose-600 rounded-2xl p-5 text-white shadow-lg"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-pink-700 text-sm">Today's Views</p>
                            <h3 className="text-3xl font-bold mt-1 text-pink-500">{formatNumber(stats?.traffic?.today?.views)}</h3>
                            <p className="text-pink-700 text-xs mt-1">{stats?.traffic?.today?.visitors} unique visitors</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl">
                            <FiEye size={24} />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-linear-to-br from-violet-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-violet-700 text-sm">This Week</p>
                            <h3 className="text-3xl font-bold mt-1 text-violet-500">{formatNumber(stats?.traffic?.week?.views)}</h3>
                            <p className="text-violet-700 text-xs mt-1">{stats?.traffic?.week?.visitors} unique visitors</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl">
                            <FiTrendingUp size={24} />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-linear-to-br from-blue-500 to-cyan-600 rounded-2xl p-5 text-white shadow-lg"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-700 text-sm">This Month</p>
                            <h3 className="text-3xl font-bold mt-1 text-blue-500">{formatNumber(stats?.traffic?.month?.views)}</h3>
                            <p className="text-blue-700 text-xs mt-1">{stats?.traffic?.month?.visitors} unique visitors</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl">
                            <BsGraphUp size={24} />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-linear-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-emerald-700 text-sm">Admin Logins (24h)</p>
                            <h3 className="text-3xl font-bold mt-1 text-emerald-500">{stats?.activity?.recentLogins || 0}</h3>
                            <p className="text-emerald-700 text-xs mt-1">Active sessions</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl">
                            <FiUsers size={24} />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Traffic Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiBarChart2 className="text-pink-600" /> Traffic Overview
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={trafficData?.dailyViews || []}>
                            <defs>
                                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip
                                labelFormatter={formatDate}
                                contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
                            />
                            <Legend />
                            <Area type="monotone" dataKey="views" stroke="#ec4899" fill="url(#colorViews)" name="Page Views" isAnimationActive={false} />
                            <Area type="monotone" dataKey="visitors" stroke="#8b5cf6" fill="url(#colorVisitors)" name="Unique Visitors" isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Device Breakdown */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiMonitor className="text-pink-600" /> Device Breakdown
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={trafficData?.deviceBreakdown || []}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="count"
                                nameKey="device"
                                isAnimationActive={false}
                            >
                                {trafficData?.deviceBreakdown?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 mt-2">
                        {trafficData?.deviceBreakdown?.map((item, index) => (
                            <div key={item.device} className="flex items-center gap-1 text-sm">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                                <span className="capitalize text-gray-600">{item.device}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Stats & Popular Pages */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Content Statistics */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiBox className="text-pink-600" /> Content Overview
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="bg-pink-50 rounded-xl p-4 text-center">
                            <FiBox className="mx-auto text-pink-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.subcategoryProducts || 0}</p>
                            <p className="text-xs text-gray-500">Products</p>
                        </div>
                        <div className="bg-violet-50 rounded-xl p-4 text-center">
                            <FiBriefcase className="mx-auto text-violet-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.jobOpenings || 0}</p>
                            <p className="text-xs text-gray-500">Job Openings</p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-4 text-center">
                            <FiImage className="mx-auto text-blue-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.events || 0}</p>
                            <p className="text-xs text-gray-500">Event Images</p>
                        </div>
                        <div className="bg-amber-50 rounded-xl p-4 text-center">
                            <FiAward className="mx-auto text-amber-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.achievements || 0}</p>
                            <p className="text-xs text-gray-500">Achievements</p>
                        </div>
                        <div className="bg-emerald-50 rounded-xl p-4 text-center">
                            <FiMessageSquare className="mx-auto text-emerald-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.testimonials || 0}</p>
                            <p className="text-xs text-gray-500">Testimonials</p>
                        </div>
                        <div className="bg-rose-50 rounded-xl p-4 text-center">
                            <BsBuilding className="mx-auto text-rose-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.clients || 0}</p>
                            <p className="text-xs text-gray-500">Clients</p>
                        </div>
                        <div className="bg-cyan-50 rounded-xl p-4 text-center">
                            <HiOutlineUserGroup className="mx-auto text-cyan-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{(stats?.content?.leaders || 0) + (stats?.content?.coreTeam || 0)}</p>
                            <p className="text-xs text-gray-500">Team Members</p>
                        </div>
                        <div className="bg-indigo-50 rounded-xl p-4 text-center">
                            <BsNewspaper className="mx-auto text-indigo-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.mediaEntries || 0}</p>
                            <p className="text-xs text-gray-500">Media Entries</p>
                        </div>
                        <div className="bg-teal-50 rounded-xl p-4 text-center">
                            <BsPeople className="mx-auto text-teal-600 mb-2" size={24} />
                            <p className="text-2xl font-bold text-gray-800">{stats?.content?.csrInitiatives || 0}</p>
                            <p className="text-xs text-gray-500">CSR Initiatives</p>
                        </div>
                    </div>
                </div>

                {/* Popular Pages */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiGlobe className="text-pink-600" /> Popular Pages
                    </h3>
                    <div className="space-y-3">
                        {popularPages.length > 0 ? (
                            popularPages.map((page, index) => (
                                <div key={page.path} className="flex items-center gap-3">
                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index < 3 ? "bg-pink-100 text-pink-600" : "bg-gray-100 text-gray-600"}`}>
                                        {index + 1}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-800 truncate">{page.title || page.path}</p>
                                        <p className="text-xs text-gray-400 truncate">{page.path}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-gray-800">{formatNumber(page.views)}</p>
                                        <p className="text-xs text-gray-400">{page.uniqueVisitors} unique</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-400">
                                <FiGlobe size={32} className="mx-auto mb-2 opacity-50" />
                                <p>No page views yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Browser & Referrers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Browser Breakdown */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiGlobe className="text-pink-600" /> Browser Usage
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={trafficData?.browserBreakdown || []} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis type="number" tick={{ fontSize: 12 }} />
                            <YAxis dataKey="browser" type="category" tick={{ fontSize: 12 }} width={80} />
                            <Tooltip />
                            <Bar dataKey="count" fill="#ec4899" radius={[0, 4, 4, 0]} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Referrers */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiTrendingUp className="text-pink-600" /> Traffic Sources
                    </h3>
                    <div className="space-y-3">
                        {trafficData?.topReferrers?.length > 0 ? (
                            trafficData.topReferrers.map((ref, index) => {
                                const total = trafficData.topReferrers.reduce((sum, r) => sum + r.count, 0);
                                const percentage = total > 0 ? ((ref.count / total) * 100).toFixed(1) : 0;
                                return (
                                    <div key={ref.source} className="space-y-1">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-700 truncate">{ref.source}</span>
                                            <span className="text-gray-500">{percentage}%</span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${percentage}%`,
                                                    backgroundColor: COLORS[index % COLORS.length],
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-8 text-gray-400">
                                <FiTrendingUp size={32} className="mx-auto mb-2 opacity-50" />
                                <p>No referrer data yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <FiActivity className="text-pink-600" /> Recent Activity
                </h3>
                <div className="space-y-3">
                    {recentActivity.length > 0 ? (
                        recentActivity.map((activity) => (
                            <div key={activity.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${getActionColor(activity.actionType)}`}>
                                    {getActionIcon(activity.actionType)}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-gray-800">
                                        <span className="font-medium">{activity.userName}</span>
                                        <span className="text-gray-500"> {activity.actionType} </span>
                                        <span className="font-medium">{activity.entityType}</span>
                                        {activity.entityName && (
                                            <span className="text-gray-500"> - {activity.entityName}</span>
                                        )}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-xs text-gray-400">{formatDate(activity.createdAt)}</p>
                                    <p className="text-xs text-gray-400">{formatTime(activity.createdAt)}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-400">
                            <FiActivity size={32} className="mx-auto mb-2 opacity-50" />
                            <p>No recent activity</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <a href="/admin/banner-slider" className="flex flex-col items-center p-4 bg-pink-50 rounded-xl hover:bg-pink-100 transition">
                        <FiImage className="text-pink-600 mb-2" size={24} />
                        <span className="text-sm text-gray-700">Edit Landing Page</span>
                    </a>
                    <a href="/admin/commercial-vehicles" className="flex flex-col items-center p-4 bg-violet-50 rounded-xl hover:bg-violet-100 transition">
                        <FiBox className="text-violet-600 mb-2" size={24} />
                        <span className="text-sm text-gray-700">Manage Products</span>
                    </a>
                    <a href="/admin/careers" className="flex flex-col items-center p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition">
                        <FiBriefcase className="text-blue-600 mb-2" size={24} />
                        <span className="text-sm text-gray-700">Job Openings</span>
                    </a>
                    <a href="/admin/events" className="flex flex-col items-center p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition">
                        <FiCalendar className="text-emerald-600 mb-2" size={24} />
                        <span className="text-sm text-gray-700">Manage Events</span>
                    </a>
                </div>
            </div>
        </div>
    );
}