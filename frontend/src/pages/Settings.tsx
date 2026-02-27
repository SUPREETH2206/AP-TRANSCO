import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Shield, Fingerprint, History, Settings2, User as UserIcon, Monitor, Clock, CheckCircle, Bell, Globe, Map as MapIcon, Sliders, Zap } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { useAuthStore } from '../store/authStore';
import { ThemeToggle } from '../components/ThemeToggle';
import api from '../lib/api';

export default function Settings() {
    const { user, token } = useAuthStore();
    const [activeTab, setActiveTab] = useState<'security' | 'history' | 'preferences'>('security');
    const [logs, setLogs] = useState<any[]>([]);
    const [loadingLogs, setLoadingLogs] = useState(false);
    const [preferences, setPreferences] = useState({
        notifications: {
            criticalAlerts: true,
            emailReports: false,
            systemHealth: true
        },
        geospatial: {
            heatmapIntensity: 75,
            refreshInterval: '1m',
            defaultZoom: 12
        },
        region: 'Andhra Pradesh (All)'
    });

    useEffect(() => {
        if (activeTab === 'history' && logs.length === 0) {
            fetchLogs();
        }
    }, [activeTab]);

    const fetchLogs = async () => {
        setLoadingLogs(true);
        try {
            const res = await api.get('/api/access-logs/me');
            setLogs(res.data);
        } catch (err) {
            console.error("Failed to fetch logs", err);
        } finally {
            setLoadingLogs(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-10">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">System Preferences</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Manage your account identity, security logs, and interface settings.</p>
                </div>
            </div>

            <div className="grid md:grid-cols-4 gap-8 items-start">
                <Card className="md:col-span-1 shadow-sm border-none bg-background">
                    <CardContent className="p-3 flex flex-col gap-1.5">
                        <Button
                            variant={activeTab === 'security' ? 'secondary' : 'ghost'}
                            className={`w-full justify-start font-semibold ${activeTab === 'security' ? 'bg-primary/10 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                            onClick={() => setActiveTab('security')}
                        >
                            <Shield className="w-4 h-4 mr-3" /> Security & Profile
                        </Button>
                        <Button
                            variant={activeTab === 'preferences' ? 'secondary' : 'ghost'}
                            className={`w-full justify-start font-semibold ${activeTab === 'preferences' ? 'bg-primary/10 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                            onClick={() => setActiveTab('preferences')}
                        >
                            <Settings2 className="w-4 h-4 mr-3" /> App Preferences
                        </Button>
                        <Button
                            variant={activeTab === 'history' ? 'secondary' : 'ghost'}
                            className={`w-full justify-start font-semibold ${activeTab === 'history' ? 'bg-primary/10 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                            onClick={() => setActiveTab('history')}
                        >
                            <History className="w-4 h-4 mr-3" /> Session History
                        </Button>
                    </CardContent>
                </Card>

                <div className="md:col-span-3 space-y-6">
                    {activeTab === 'security' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <Card className="shadow-lg border-t-4 border-t-primary bg-card/50 backdrop-blur-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                                <CardHeader className="pb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-black shadow-inner">
                                            {user?.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <CardTitle className="text-2xl font-bold">{user?.name}</CardTitle>
                                            <CardDescription className="text-sm font-semibold text-primary uppercase tracking-widest mt-1">Authorized Identity Token</CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-background border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex items-center gap-2 text-muted-foreground mb-2"><UserIcon className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">Designation</span></div>
                                            <div className="text-foreground font-semibold text-lg">{user?.name}</div>
                                        </div>
                                        <div className="bg-background border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex items-center gap-2 text-muted-foreground mb-2"><Shield className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">Clearance Level</span></div>
                                            <div className="text-foreground font-semibold text-lg flex items-center gap-2">
                                                {user?.role} <CheckCircle className="w-4 h-4 text-emerald-500" />
                                            </div>
                                        </div>
                                        <div className="bg-background border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow md:col-span-2">
                                            <div className="flex items-center gap-2 text-muted-foreground mb-2"><Fingerprint className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">Department</span></div>
                                            <div className="text-foreground font-semibold text-lg">{user?.department}</div>
                                        </div>
                                    </div>
                                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 p-4 rounded-xl text-sm font-medium flex gap-3">
                                        <Shield className="w-5 h-5 shrink-0" />
                                        Your account is actively secured and monitored by AP TRANSCO Vigilance directives. Multi-factor authentication policies are enforced automatically.
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'preferences' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 pb-10">
                            {/* Notification Intelligence */}
                            <Card className="shadow-lg border-l-4 border-l-amber-500 overflow-hidden">
                                <CardHeader className="bg-amber-500/5 pb-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Bell className="w-5 h-5 text-amber-600" />
                                            <CardTitle className="text-xl font-bold">Notification Intelligence</CardTitle>
                                        </div>
                                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">System Priority</Badge>
                                    </div>
                                    <CardDescription>Configure how the intelligence engine communicates critical findings.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 pt-6">
                                    <div className="flex items-center justify-between p-4 bg-background border rounded-2xl hover:border-amber-200 transition-colors">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Zap className="w-4 h-4 text-amber-500" />
                                                <p className="font-bold text-foreground">Critical Alert Push</p>
                                            </div>
                                            <p className="text-xs text-muted-foreground">Immediate browser notifications for detected power theft anomalies.</p>
                                        </div>
                                        <Button
                                            variant={preferences.notifications.criticalAlerts ? 'default' : 'outline'}
                                            onClick={() => setPreferences({
                                                ...preferences,
                                                notifications: { ...preferences.notifications, criticalAlerts: !preferences.notifications.criticalAlerts }
                                            })}
                                            className="rounded-full px-6"
                                        >
                                            {preferences.notifications.criticalAlerts ? 'Active' : 'Disabled'}
                                        </Button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-background border rounded-2xl hover:border-amber-200 transition-colors">
                                        <div className="space-y-1">
                                            <p className="font-bold text-foreground">Weekly Digest Reports</p>
                                            <p className="text-xs text-muted-foreground">Receive encrypted PDF summaries of regional loss analysis via email.</p>
                                        </div>
                                        <Button
                                            variant={preferences.notifications.emailReports ? 'default' : 'outline'}
                                            onClick={() => setPreferences({
                                                ...preferences,
                                                notifications: { ...preferences.notifications, emailReports: !preferences.notifications.emailReports }
                                            })}
                                            className="rounded-full px-6"
                                        >
                                            {preferences.notifications.emailReports ? 'Subscribed' : 'Enable'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Geospatial & Visualization */}
                            <Card className="shadow-lg border-l-4 border-l-primary overflow-hidden">
                                <CardHeader className="bg-primary/5 pb-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <MapIcon className="w-5 h-5 text-primary" />
                                            <CardTitle className="text-xl font-bold">Geospatial & Visualization</CardTitle>
                                        </div>
                                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">GIS Engine v2.0</Badge>
                                    </div>
                                    <CardDescription>Adjust technical parameters for real-time telemetry rendering.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6 pt-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <p className="font-bold text-foreground flex items-center gap-2">
                                                    <Sliders className="w-4 h-4" /> Heatmap Intensity
                                                </p>
                                                <p className="text-xs text-muted-foreground">Current calibration for anomaly clustering visualization.</p>
                                            </div>
                                            <span className="text-sm font-black text-primary bg-primary/10 px-3 py-1 rounded-lg">{preferences.geospatial.heatmapIntensity}%</span>
                                        </div>
                                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-500"
                                                style={{ width: `${preferences.geospatial.heatmapIntensity}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            {[25, 50, 75, 100].map(val => (
                                                <Button
                                                    key={val}
                                                    variant="ghost"
                                                    size="sm"
                                                    className={`hover:bg-primary/5 ${preferences.geospatial.heatmapIntensity === val ? 'text-primary font-bold' : 'text-muted-foreground'}`}
                                                    onClick={() => setPreferences({
                                                        ...preferences,
                                                        geospatial: { ...preferences.geospatial, heatmapIntensity: val }
                                                    })}
                                                >
                                                    {val}%
                                                </Button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-muted/20 border rounded-2xl space-y-2">
                                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Telemetry Refresh</p>
                                            <div className="flex flex-wrap gap-2">
                                                {['30s', '1m', '5m'].map(interval => (
                                                    <Button
                                                        key={interval}
                                                        variant={preferences.geospatial.refreshInterval === interval ? 'secondary' : 'ghost'}
                                                        size="sm"
                                                        onClick={() => setPreferences({
                                                            ...preferences,
                                                            geospatial: { ...preferences.geospatial, refreshInterval: interval }
                                                        })}
                                                        className="h-8 rounded-lg"
                                                    >
                                                        {interval}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="p-4 bg-muted/20 border rounded-2xl space-y-2">
                                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Default Zoom</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-bold">{preferences.geospatial.defaultZoom}x</span>
                                                <div className="flex gap-1">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-7 w-7"
                                                        onClick={() => setPreferences({
                                                            ...preferences,
                                                            geospatial: { ...preferences.geospatial, defaultZoom: Math.max(1, preferences.geospatial.defaultZoom - 1) }
                                                        })}
                                                    >-</Button>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-7 w-7"
                                                        onClick={() => setPreferences({
                                                            ...preferences,
                                                            geospatial: { ...preferences.geospatial, defaultZoom: Math.min(20, preferences.geospatial.defaultZoom + 1) }
                                                        })}
                                                    >+</Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Regional & Appearance */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <Card className="shadow-lg border-l-4 border-l-emerald-500">
                                    <CardHeader className="pb-4">
                                        <div className="flex items-center gap-2">
                                            <Globe className="w-5 h-5 text-emerald-600" />
                                            <CardTitle className="text-lg font-bold">Monitoring Region</CardTitle>
                                        </div>
                                        <CardDescription>Primary focus for dashboard analytics.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <select
                                            className="w-full bg-background border rounded-xl p-3 font-semibold text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                            value={preferences.region}
                                            onChange={(e) => setPreferences({ ...preferences, region: e.target.value })}
                                        >
                                            <option>Andhra Pradesh (All)</option>
                                            <option>Visakhapatnam District</option>
                                            <option>Vijayawada Region</option>
                                            <option>Tirupati Circle</option>
                                            <option>Nellore Division</option>
                                        </select>
                                    </CardContent>
                                </Card>

                                <div className="space-y-6">
                                    <Card className="shadow-lg border-l-4 border-l-indigo-500">
                                        <CardHeader className="pb-4">
                                            <div className="flex items-center gap-2">
                                                <Monitor className="w-5 h-5 text-indigo-600" />
                                                <CardTitle className="text-lg font-bold">Interface Theme</CardTitle>
                                            </div>
                                            <CardDescription>Customize visual appearance.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex items-center justify-between p-2 bg-muted/40 border rounded-xl">
                                                <span className="text-xs font-bold text-muted-foreground ml-2">Toggle Theme</span>
                                                <ThemeToggle />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="shadow-lg border-l-4 border-l-orange-500">
                                        <CardHeader className="pb-4">
                                            <div className="flex items-center gap-2">
                                                <Sliders className="w-5 h-5 text-orange-600" />
                                                <CardTitle className="text-lg font-bold">Typography Scaling</CardTitle>
                                            </div>
                                            <CardDescription>Refine global font accessibility for the command interface.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex items-center gap-2 p-1 bg-muted/30 rounded-lg border">
                                                {[
                                                    { label: 'Compact', scale: '0.95' },
                                                    { label: 'Standard', scale: '1.0' },
                                                    { label: 'Enhanced', scale: '1.05' }
                                                ].map((opt) => {
                                                    const currentScale = localStorage.getItem('font-scale') || '1.0';
                                                    const isActive = currentScale === opt.scale;

                                                    return (
                                                        <button
                                                            key={opt.label}
                                                            onClick={() => {
                                                                localStorage.setItem('font-scale', opt.scale);
                                                                document.documentElement.style.setProperty('--font-scale', opt.scale);
                                                                window.dispatchEvent(new Event('storage'));
                                                            }}
                                                            className={`flex-1 py-1.5 px-3 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${isActive ? 'bg-background shadow text-foreground border border-border/50' : 'text-muted-foreground hover:text-foreground'}`}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <Card className="shadow-sm">
                                <CardHeader className="border-b bg-muted/20">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <History className="w-5 h-5 text-primary" /> Session History
                                    </CardTitle>
                                    <CardDescription>Recent access logs and actions performed under your identity token.</CardDescription>
                                </CardHeader>
                                <CardContent className="p-0">
                                    {loadingLogs ? (
                                        <div className="p-8 text-center text-muted-foreground text-sm font-medium animate-pulse">Decrypting access logs...</div>
                                    ) : logs.length === 0 ? (
                                        <div className="p-8 text-center text-muted-foreground text-sm font-medium">No session history retained.</div>
                                    ) : (
                                        <div className="divide-y">
                                            {logs.map(log => (
                                                <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-muted/30 transition-colors">
                                                    <div className="mt-1 shrink-0 p-2 bg-primary/10 rounded-full text-primary">
                                                        <Clock className="w-4 h-4" />
                                                    </div>
                                                    <div className="flex-1 space-y-1">
                                                        <p className="text-sm font-bold text-foreground">
                                                            {log.action} <span className="font-normal text-muted-foreground mx-1">on</span> {log.resource}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground flex items-center gap-2 font-mono">
                                                            <span>{new Date(log.timestamp).toLocaleString()}</span>
                                                            <span className="w-1 h-1 bg-border rounded-full"></span>
                                                            <span className={log.status === 'SUCCESS' ? 'text-emerald-500 font-semibold' : 'text-red-500 font-semibold'}>{log.status}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
