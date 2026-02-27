import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, Activity, CheckCircle2, IndianRupee, Briefcase, Zap, ChevronRight } from 'lucide-react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#1e3a8a', '#3b82f6', '#93c5fd', '#bfdbfe'];
const SEVERITY_COLORS: Record<string, string> = { LOW: '#10b981', MEDIUM: '#f59e0b', HIGH: '#ef4444', CRITICAL: '#7f1d1d' };

export default function Dashboard() {
    const [stats, setStats] = useState<any>(null);
    const [charts, setCharts] = useState<any>(null);
    const [feeders, setFeeders] = useState<any[]>([]);
    const [riskyConsumers, setRiskyConsumers] = useState<any[]>([]);
    const [liveCases, setLiveCases] = useState<any[]>([]);
    const [dateRange, setDateRange] = useState('30d');
    const { token } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!token) return;
            setStats(null); // trigger loading state
            try {
                const qs = `?range=${dateRange}`;

                const config = { headers: { Authorization: `Bearer ${token}` } };
                const [kpisRes, chartsRes, feedersRes, riskyRes] = await Promise.all([
                    api.get(`/analytics/kpis${qs}`),
                    api.get(`/analytics/charts${qs}`),
                    api.get(`/analytics/feeders${qs}`),
                    api.get(`/analytics/risky-consumers${qs}`)
                ]);
                setStats(kpisRes.data);
                setCharts(chartsRes.data);
                setFeeders(feedersRes.data);
                setRiskyConsumers(riskyRes.data);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            }
        };
        fetchDashboardData();

        const socketUrl = (import.meta.env.VITE_API_URL || window.location.origin);
        const socket = io(socketUrl, { path: '/socket.io' });
        socket.on('case:new', (newCase) => {
            setLiveCases(prev => [newCase, ...prev].slice(0, 5));
        });
        socket.on('case:updated', (updatedCase) => {
            setLiveCases(prev => {
                const existing = prev.find(c => c.caseNo === updatedCase.caseNo);
                if (existing) {
                    return prev.map(c => c.caseNo === updatedCase.caseNo ? updatedCase : c);
                }
                return [updatedCase, ...prev].slice(0, 5);
            });
        });

        return () => {
            socket.disconnect();
        };
    }, [token]);

    if (!stats || !charts) return <div className="p-8 animate-pulse font-medium text-muted-foreground">Loading Executive Intelligence...</div>;

    const topFeeder = feeders[0];

    return (
        <div className="space-y-6 max-w-screen-2xl mx-auto pb-10">
            {stats.criticalCases > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-600 border-none text-white p-4 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.5)] flex items-center justify-between gap-4 animate-pulse"
                >
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-2 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="font-black text-sm uppercase tracking-widest">Critical Anomaly Notification (C.A.N) Active</h3>
                            <p className="text-[10px] font-bold text-red-100 uppercase opacity-90 mt-0.5">Protocol G.O. Ms 42: Mandatory mobilization required for {stats.criticalCases} zone(s)</p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" className="bg-white/10 hover:bg-white/20 border-white/30 text-white font-bold h-8 text-[10px] uppercase tracking-tighter" onClick={() => navigate('/cases?severity=CRITICAL')}>
                        View C.A.N Zones
                    </Button>
                </motion.div>
            )}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Executive Intelligence Dashboard</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Advanced analytics, feeder exposure, and live threat feed.</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Timeframe:</span>
                    <select
                        className="h-9 px-3 rounded-md border border-input bg-card font-bold text-sm shadow-sm"
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                    >
                        <option value="current">Current Month</option>
                        <option value="6m">Last 6 Months</option>
                        <option value="1y">Last 1 Year</option>
                        <option value="all">Last 30 Days (Default)</option>
                    </select>
                </div>
            </div>

            {/* AI Summary Card */}
            {topFeeder && (
                <Card className="bg-primary border-none text-primary-foreground shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                        <Zap size={120} />
                    </div>
                    <CardContent className="p-6 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div className="space-y-1.5">
                            <h3 className="font-bold text-blue-200 tracking-wide uppercase text-xs">Intelligence Summary</h3>
                            <p className="text-lg md:text-xl font-medium leading-relaxed">
                                Feeder <strong className="text-white">{topFeeder.feederId}</strong> shows the highest exposure with <strong className="text-red-400">₹{(topFeeder.totalEstimatedLossInr / 100000).toFixed(2)}L</strong> estimated loss and <strong className="text-white">{topFeeder.casesCount}</strong> active flags.
                                Currently tracking <strong className="text-red-400">{stats.criticalCases} CRITICAL</strong> cases demanding immediate field assignment.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* KPIs */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card className="border-l-4 border-l-slate-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Total Cases</CardTitle>
                        <Briefcase className="h-4 w-4 text-slate-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-foreground">{stats.totalCases}</div>
                        <p className="text-[10px] text-muted-foreground mt-1 font-medium">+{stats.last24hNewCases} in 24h</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Open & Under Review</CardTitle>
                        <Activity className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-foreground">{stats.openCases + stats.underReviewCases}</div>
                        <p className="text-[10px] text-muted-foreground mt-1 font-medium">Pending Processing</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500 shadow-sm bg-orange-50/50 dark:bg-orange-950/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-bold text-orange-700 dark:text-orange-400 uppercase tracking-wide">High Suspicion (70-85)</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-700 dark:text-orange-400">{stats.highRiskCases}</div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-red-600 shadow-sm bg-red-50/50 dark:bg-red-950/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-bold text-red-700 dark:text-red-400 uppercase tracking-wide flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                            </span>
                            Critical (86-100)
                        </CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-600 animate-pulse" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-700 dark:text-red-400">{stats.criticalCases}</div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-primary shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Est. Exposure</CardTitle>
                        <IndianRupee className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-foreground">₹{(stats.totalEstimatedLossInr / 100000).toFixed(2)}L</div>
                        <p className="text-[10px] text-green-600 mt-1 font-bold">₹{(stats.totalRecoveredInr / 100000).toFixed(2)}L Recovered</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Chart 1: Daily Case Trend */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-sm font-bold">Detection Volume Trend</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[250px] w-full">
                        {charts.dailyCaseTrend.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground font-medium">
                                Awaiting Telemetry Data
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={charts.dailyCaseTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                                    <RechartsTooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                                    <Area type="monotone" dataKey="cases" stroke="#1e3a8a" strokeWidth={2} fillOpacity={1} fill="url(#colorCases)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Chart 2: Severity Distribution */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-sm font-bold">Severity Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[250px] w-full">
                        {charts.severityDistribution.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground font-medium">
                                Awaiting Telemetry Data
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <defs>
                                        <radialGradient id="gradLOW" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="#6ee7b7" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#10b981" stopOpacity={1} />
                                        </radialGradient>
                                        <radialGradient id="gradMEDIUM" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="#fcd34d" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#f59e0b" stopOpacity={1} />
                                        </radialGradient>
                                        <radialGradient id="gradHIGH" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="#fca5a5" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#ef4444" stopOpacity={1} />
                                        </radialGradient>
                                        <radialGradient id="gradCRITICAL" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="#f87171" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#b91c1c" stopOpacity={1} />
                                        </radialGradient>
                                    </defs>
                                    <Pie data={charts.severityDistribution} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={8} cornerRadius={6} stroke="none">
                                        {charts.severityDistribution.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={`url(#grad${entry.name})`} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px hsl(var(--foreground)/0.1)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                        <div className="flex justify-center gap-4 text-xs font-bold mt-2">
                            {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(sev => (
                                <div key={sev} className="flex items-center gap-1.5">
                                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ background: `var(--color-${sev.toLowerCase()}, ${SEVERITY_COLORS[sev]})` }}></div>
                                    <span className="text-muted-foreground">{sev}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Live Stream */}
                <Card className="shadow-sm flex flex-col">
                    <CardHeader className="border-b bg-muted/20 py-3">
                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                            </span>
                            Active Stream
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto p-0 h-[250px]">
                        {liveCases.length === 0 ? (
                            <div className="flex items-center justify-center p-8 text-muted-foreground text-xs font-medium h-full text-center">
                                Monitoring system steady.<br />No anomalies in the last 15 minutes.
                            </div>
                        ) : (
                            <div className="divide-y">
                                {liveCases.map((c, i) => (
                                    <div key={i} className={`p-3 hover:bg-muted/50 transition-colors animate-in fade-in slide-in-from-top-2 ${c.severity === 'CRITICAL' ? 'bg-red-500/10 border-l-4 border-l-red-600' : c.score >= 70 ? 'border-l-4 border-l-orange-500' : ''}`}>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-semibold text-sm text-foreground truncate max-w-[140px]">{c.caseNo} - {c.anomalyType?.replace(/_/g, ' ')}</span>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-sm shadow-sm ${c.severity === 'CRITICAL' ? 'bg-red-600 text-white animate-pulse' : c.score >= 70 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                                                {c.severity || 'HIGH'} ({c.score})
                                            </span>
                                        </div>
                                        <div className="text-xs text-muted-foreground font-medium truncate">
                                            {c.consumer?.name || 'Unknown'} ({c.consumer?.consumerNo || 'N/A'})
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Feeder Risk Table */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-sm font-bold">Top 5 Feeder Exposure</CardTitle>
                        <CardDescription className="text-xs">Highest impact feeders across the grid.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-base text-left">
                                <thead className="text-sm text-muted-foreground uppercase bg-muted/50">
                                    <tr>
                                        <th className="px-4 py-3 rounded-l-md font-bold">Feeder ID</th>
                                        <th className="px-4 py-3 font-bold">Cases</th>
                                        <th className="px-4 py-3 font-bold">Avg Score</th>
                                        <th className="px-4 py-3 rounded-r-md font-bold">Exposure (INR)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {feeders.slice(0, 5).map((f) => (
                                        <tr key={f.feederId} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-4 font-bold text-foreground">{f.feederId}</td>
                                            <td className="px-4 py-4 text-muted-foreground font-medium">{f.casesCount}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-0.5 rounded-sm text-xs font-bold ${f.avgScore >= 70 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                                                    {f.avgScore}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-mono font-bold text-primary">₹{f.totalEstimatedLossInr.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Top Risky Consumers */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-sm font-bold">Top 5 Suspicious Connections</CardTitle>
                        <CardDescription className="text-xs">Consumers with highest active anomaly scores.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-base text-left">
                                <thead className="text-sm text-muted-foreground uppercase bg-muted/50">
                                    <tr>
                                        <th className="px-4 py-3 rounded-l-md font-bold">Case / Consumer</th>
                                        <th className="px-4 py-3 font-bold">Feeder</th>
                                        <th className="px-4 py-3 font-bold">Score</th>
                                        <th className="px-4 py-3 rounded-r-md font-bold">Est. Loss</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {riskyConsumers.map((c) => (
                                        <tr key={c.caseNo} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
                                            <td className="px-4 py-4">
                                                <div className="font-bold text-foreground">{c.consumer?.name}</div>
                                                <div className="text-xs text-muted-foreground mt-0.5">{c.caseNo}</div>
                                            </td>
                                            <td className="px-4 py-4 text-sm font-medium">{c.consumer?.feederId}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-0.5 rounded-sm text-xs font-bold ${c.severity === 'CRITICAL' ? 'bg-red-600 text-white animate-pulse' : c.score >= 70 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                                                    {c.score}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-mono font-bold text-primary">₹{c.lossEstimateInr?.toLocaleString() || 0}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
