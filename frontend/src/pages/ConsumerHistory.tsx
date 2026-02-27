import { useState, useEffect } from 'react';
import api from '../lib/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { History, TrendingUp, AlertTriangle, Activity, Database, FileText, ChevronRight, IndianRupee } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export default function ConsumerHistory() {
    const [consumers, setConsumers] = useState<any[]>([]);
    const [selectedId, setSelectedId] = useState<string>('');
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState<'db' | 'manual'>('db');
    const [manualData, setManualData] = useState({
        consumerNo: '',
        name: '',
        address: '',
        district: 'Guntur'
    });
    const { token } = useAuthStore();

    useEffect(() => {
        const fetchConsumers = async () => {
            try {
                const res = await api.get('/consumers');
                setConsumers(res.data);
                if (res.data.length > 0) setSelectedId(res.data[0].id || res.data[0]._id);
            } catch (err) {
                console.error(err);
            }
        };
        if (token) fetchConsumers();
    }, [token]);

    useEffect(() => {
        const fetchHistory = async () => {
            if (!selectedId) return;
            setLoading(true);
            try {
                const res = await api.get(`/consumers/${selectedId}/history?range=6m`);
                setHistory(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [selectedId]);

    const handleManualSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/billing/generate-6m', manualData);
            setHistory(res.data);
            setSelectedId(''); // Clear selection to show manual data
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const activeConsumer = consumers.find(c => (c.id || c._id) === selectedId);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Usage Analytics</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Review 6-month historical consumption and anomaly patterns.</p>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="flex bg-muted p-1 rounded-lg">
                        <button
                            onClick={() => setMode('db')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${mode === 'db' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}
                        >
                            <Database className="w-4 h-4" /> From Database
                        </button>
                        <button
                            onClick={() => setMode('manual')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${mode === 'manual' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}
                        >
                            <FileText className="w-4 h-4" /> Manual Entry
                        </button>
                    </div>
                    {mode === 'db' && (
                        <div className="w-72">
                            <Select value={selectedId} onValueChange={setSelectedId}>
                                <SelectTrigger className="bg-card font-semibold shadow-sm">
                                    <SelectValue placeholder="Select Consumer" />
                                </SelectTrigger>
                                <SelectContent>
                                    {consumers.map(c => (
                                        <SelectItem key={c.id || c._id} value={c.id || c._id}>
                                            {c.consumerNumber} - {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </div>
            </div>

            {mode === 'manual' && (
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardContent className="p-6">
                        <form onSubmit={handleManualSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase text-blue-800">Consumer No</Label>
                                <Input
                                    placeholder="e.g. 10293847"
                                    className="bg-white border-blue-200 font-bold"
                                    value={manualData.consumerNo}
                                    onChange={(e) => setManualData({ ...manualData, consumerNo: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase text-blue-800">Consumer Name</Label>
                                <Input
                                    placeholder="Full Name"
                                    className="bg-white border-blue-200 font-bold"
                                    value={manualData.name}
                                    onChange={(e) => setManualData({ ...manualData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase text-blue-800">Primary Address</Label>
                                <Input
                                    placeholder="Street/Village"
                                    className="bg-white border-blue-200 font-bold"
                                    value={manualData.address}
                                    onChange={(e) => setManualData({ ...manualData, address: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase text-blue-800">Govt. District</Label>
                                <select
                                    className="w-full h-10 px-3 bg-white border border-blue-200 rounded-md font-bold text-sm"
                                    value={manualData.district}
                                    onChange={(e) => setManualData({ ...manualData, district: e.target.value })}
                                >
                                    <option value="Guntur">Guntur</option>
                                    <option value="Vijayawada">Vijayawada</option>
                                    <option value="Visakhapatnam">Visakhapatnam</option>
                                    <option value="Tirupati">Tirupati</option>
                                </select>
                            </div>
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 shadow-lg" disabled={loading}>
                                {loading ? 'Generating...' : 'Analyze History'} <ChevronRight className="ml-2 w-4 h-4" />
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {history.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-primary/5 border-primary/10 shadow-sm">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary"><TrendingUp className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Analytics Mode</p>
                                <p className="text-xl font-bold">{mode === 'db' ? 'Live System' : 'Manual Audit'}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-blue-500/5 border-blue-500/10 shadow-sm">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><IndianRupee className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Est. Revenue Loss</p>
                                <p className="text-xl font-bold">₹{Math.floor(history.reduce((acc, c) => acc + c.amount, 0) * 0.15).toLocaleString()}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-red-500/5 border-red-500/10 shadow-sm">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-2 bg-red-500/10 rounded-lg text-red-500"><AlertTriangle className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Total Anomalies</p>
                                <p className="text-xl font-bold">{history.reduce((acc, current) => acc + (current.anomalies || 0), 0)}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-500/5 border-slate-500/10 shadow-sm">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-2 bg-slate-500/10 rounded-lg text-slate-500"><History className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Data Points</p>
                                <p className="text-xl font-bold">{history.length} Months</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base font-bold flex items-center gap-2 uppercase tracking-wide">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            6-Month Energy Consumption (kWh)
                        </CardTitle>
                        <CardDescription>Monthly aggregated pulse counts</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                <XAxis dataKey="month" fontSize={12} fontWeight={600} tickLine={false} axisLine={false} />
                                <YAxis fontSize={12} fontWeight={600} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                                />
                                <Bar dataKey="energy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} name="Energy Usage (kWh)" />
                                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} name="Bill Amount (₹)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base font-bold flex items-center gap-2 uppercase tracking-wide">
                            <Activity className="w-4 h-4 text-blue-500" />
                            Average Current (Amps) Performance
                        </CardTitle>
                        <CardDescription>Mean phase current across last 6 billing cycles</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                <XAxis dataKey="month" fontSize={12} fontWeight={600} tickLine={false} axisLine={false} />
                                <YAxis fontSize={12} fontWeight={600} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
                                />
                                <Legend />
                                <Line type="monotone" dataKey="avgAmps" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="anomalies" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {history.length > 0 && (
                <Card className="shadow-sm border-t-4 border-t-blue-600">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-xl font-black text-slate-800 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-blue-600" />
                            Detailed Consumption Record
                        </CardTitle>
                        <CardDescription className="font-medium text-slate-500">Official monthly meter readings and billing breakdown.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="rounded-md border bg-card">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead className="font-black text-[11px] uppercase tracking-tighter text-slate-600">Billing Period</TableHead>
                                        <TableHead className="font-black text-[11px] uppercase tracking-tighter text-slate-600 text-right">Opening (kWh)</TableHead>
                                        <TableHead className="font-black text-[11px] uppercase tracking-tighter text-slate-600 text-right">Closing (kWh)</TableHead>
                                        <TableHead className="font-black text-[11px] uppercase tracking-tighter text-slate-600 text-right">Consumed Units</TableHead>
                                        <TableHead className="font-black text-[11px] uppercase tracking-tighter text-slate-600 text-right">Rate (₹/Unit)</TableHead>
                                        <TableHead className="font-black text-[11px] uppercase tracking-tighter text-slate-600 text-right">Net Amount</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {history.map((row, i) => (
                                        <TableRow key={i} className="hover:bg-blue-50/30 transition-colors">
                                            <TableCell className="font-bold text-slate-800">{row.month}</TableCell>
                                            <TableCell className="text-right font-mono text-slate-500">{row.startKwh?.toLocaleString() || '---'}</TableCell>
                                            <TableCell className="text-right font-mono text-slate-700 font-bold">{row.endKwh?.toLocaleString() || '---'}</TableCell>
                                            <TableCell className="text-right">
                                                <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-black">
                                                    {row.energy} kWh
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-slate-600">₹{row.rate || '7.45'}</TableCell>
                                            <TableCell className="text-right font-black text-slate-900">₹{row.amount?.toLocaleString()}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-lg flex gap-3 text-amber-800 text-sm font-medium">
                            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                            <div>
                                <p className="font-bold">Audit Note:</p>
                                <p className="text-[12px] opacity-90">Bill amounts are calculated based on standard domestic slabs for the AP state region. Manual entry mode generates deterministic projections for demonstration purposes.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
