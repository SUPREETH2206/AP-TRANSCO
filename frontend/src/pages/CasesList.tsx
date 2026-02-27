import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Search, Filter, ShieldAlert, Plus, X, AlertCircle } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function CasesList() {
    const [cases, setCases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [range, setRange] = useState('30d');
    const { token, user } = useAuthStore();
    const navigate = useNavigate();

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [consumers, setConsumers] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        consumerId: '',
        anomalyType: 'ILLEGAL_TAP',
        severity: 'MEDIUM',
        description: '',
        district: user?.department?.includes('District') ? user.department.split(' ')[0] : 'Vijayawada'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchCases = async () => {
            if (!token) return;
            setLoading(true);
            try {
                let url = '/cases';
                if (range !== 'all') {
                    let from = new Date();
                    if (range === '30d') from.setDate(from.getDate() - 30);
                    if (range === '6m') from.setMonth(from.getMonth() - 6);
                    if (range === '1y') from.setFullYear(from.getFullYear() - 1);
                    url = `/cases?from=${from.toISOString()}&to=${new Date().toISOString()}`;
                }

                const res = await api.get(url, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setCases(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, [token, range]);

    useEffect(() => {
        if (isModalOpen && consumers.length === 0) {
            api.get('/consumers').then(res => setConsumers(res.data)).catch(console.error);
        }
    }, [isModalOpen]);

    const handleCreateCase = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/cases', formData);
            setIsModalOpen(false);
            // Refresh list
            const res = await api.get('/cases');
            setCases(res.data);
            setFormData({
                consumerId: '',
                anomalyType: 'ILLEGAL_TAP',
                severity: 'MEDIUM',
                description: '',
                district: user?.department?.includes('District') ? user.department.split(' ')[0] : 'Vijayawada'
            });
        } catch (err) {
            console.error(err);
            alert("Failed to report anomaly. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredCases = cases.filter(c =>
        c.caseNumber?.toLowerCase().includes(search.toLowerCase()) ||
        c.anomalyType?.toLowerCase().includes(search.toLowerCase()) ||
        (c.consumerName || c.consumer?.name)?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Case Repository</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Manage and update status for detected theft incidents.</p>
                </div>
                {user?.role === 'FIELD' && (
                    <Button onClick={() => setIsModalOpen(true)} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg transform transition hover:scale-105">
                        <Plus className="w-5 h-5" /> Report Anomaly
                    </Button>
                )}
            </div>

            <Card className="shadow-sm border-t-4 border-t-slate-800">
                <div className="p-4 border-b flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
                    <div className="flex items-center gap-2 w-full max-w-sm">
                        <Search className="w-4 h-4 text-muted-foreground absolute ml-3" />
                        <Input
                            placeholder="Search Case ID or Anomaly..."
                            className="pl-9 font-medium bg-background"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            className="h-9 px-3 rounded-md border border-input bg-background font-medium text-sm shadow-sm"
                            value={range}
                            onChange={(e) => setRange(e.target.value)}
                        >
                            <option value="30d">Last 30 Days</option>
                            <option value="6m">Last 6 Months</option>
                            <option value="1y">Last 1 Year</option>
                            <option value="all">All Time</option>
                        </select>
                        <Button variant="outline" className="shrink-0 gap-2 font-semibold shadow-sm">
                            <Filter className="w-4 h-4" /> Filter Status
                        </Button>
                    </div>
                </div>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-muted/40 text-xs uppercase tracking-wider">
                            <TableRow>
                                <TableHead className="w-[120px] font-bold text-foreground">Case ID</TableHead>
                                <TableHead className="font-bold text-foreground">Description</TableHead>
                                <TableHead className="font-bold text-foreground">Consumer Info</TableHead>
                                <TableHead className="font-bold text-foreground">Threat Score</TableHead>
                                <TableHead className="font-bold text-foreground">Status</TableHead>
                                <TableHead className="text-right font-bold text-foreground">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground font-medium">
                                        Fetching active cases securely...
                                    </TableCell>
                                </TableRow>
                            ) : filteredCases.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground font-medium">
                                        No cases found matching criteria.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredCases.map((c) => {
                                    const caseId = c.id || c._id;
                                    return (
                                        <TableRow
                                            key={caseId}
                                            className="group hover:bg-muted/30 transition-colors cursor-pointer"
                                            onClick={() => navigate(`/cases/${caseId}`)}
                                        >
                                            <TableCell className="font-bold text-primary">{c.caseNumber || c.caseNo}</TableCell>
                                            <TableCell>
                                                <div className="font-semibold text-foreground text-sm">{c.anomalyType?.replace(/_/g, ' ')}</div>
                                                <div className="text-xs text-muted-foreground mt-1 max-w-[200px] truncate">{c.reasons?.join(', ')}</div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium text-foreground text-sm">{c.consumerName || c.consumer?.name || 'Unknown'}</div>
                                                <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-xs">{c.consumerAddress || c.consumer?.address}</div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 font-bold">
                                                    {c.score >= 70 && <ShieldAlert className="w-4 h-4 text-red-500" />}
                                                    <span className={c.score >= 70 ? 'text-red-600' : 'text-foreground'}>{c.score}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${c.status === 'OPEN' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                    c.status === 'UNDER_REVIEW' || c.status === 'FIELD_ASSIGNED' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                                        'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                                    }`}>
                                                    {c.status.replace(/_/g, ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" className="font-black text-[10px] tracking-widest text-primary uppercase">
                                                    Details
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Manual Report Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    <Card className="w-full max-w-lg shadow-2xl border-t-8 border-t-blue-600 animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b flex justify-between items-center bg-blue-50/50">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                                <ShieldAlert className="w-5 h-5 text-blue-600" /> Official Anomaly Report
                            </h3>
                            <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="rounded-full hover:bg-red-50 hover:text-red-500">
                                <X className="w-5 h-5" />
                            </Button>
                        </div>
                        <form onSubmit={handleCreateCase}>
                            <CardContent className="p-6 space-y-5">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Target Consumer</Label>
                                    <Select
                                        value={formData.consumerId}
                                        onValueChange={(val: any) => setFormData({ ...formData, consumerId: val })}
                                    >
                                        <SelectTrigger className="bg-muted/10 font-bold">
                                            <SelectValue placeholder="Select high-risk asset..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {consumers.map(c => (
                                                <SelectItem key={c.id} value={c.id}>
                                                    {c.consumerNumber} - {c.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Anomaly Type</Label>
                                        <select
                                            className="w-full h-10 px-3 bg-muted/10 rounded-md border font-bold text-sm"
                                            value={formData.anomalyType}
                                            onChange={(e) => setFormData({ ...formData, anomalyType: e.target.value })}
                                        >
                                            <option value="ILLEGAL_TAP">Direct Tapping</option>
                                            <option value="BYPASS">Meter Bypass</option>
                                            <option value="TAMPERING">Physical Tamper</option>
                                            <option value="NEUTRAL_FAULT">Neutral Disturbance</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Field Severity</Label>
                                        <select
                                            className="w-full h-10 px-3 bg-muted/10 rounded-md border font-bold text-sm"
                                            value={formData.severity}
                                            onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                        >
                                            <option value="LOW">Low Risk</option>
                                            <option value="MEDIUM">Suspicious</option>
                                            <option value="HIGH">High Risk</option>
                                            <option value="CRITICAL">Definite Theft</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">District / Mandalam</Label>
                                    <Input
                                        className="font-bold bg-muted/10"
                                        value={formData.district}
                                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                        placeholder="e.g. Visakhapatnam North"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Observer Notes</Label>
                                    <textarea
                                        className="w-full min-h-[100px] p-3 rounded-md border text-sm font-medium bg-muted/10 focus:ring-2 focus:ring-blue-500/20 outline-none"
                                        placeholder="Describe the findings including evidence location..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="flex gap-2 p-3 bg-blue-50 rounded-lg text-[11px] text-blue-700 font-bold border border-blue-100">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    Submitting this report will notify the Vigilance Analyst immediately. Ensure all observations are factual.
                                </div>
                            </CardContent>
                            <div className="p-4 bg-muted/20 border-t flex gap-3">
                                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="flex-1 font-bold">Cancel</Button>
                                <Button type="submit" disabled={isSubmitting || !formData.consumerId} className="flex-1 font-bold bg-blue-600 hover:bg-blue-700 text-white">
                                    {isSubmitting ? 'Reporting...' : 'Submit Records'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
