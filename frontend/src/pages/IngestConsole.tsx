import { useState, useEffect, useRef } from 'react';
import api from '../lib/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { RefreshCcw, Activity, Play, Square, Plus, Search, MapPin, Database, Zap, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function IngestConsole() {
    const [loading, setLoading] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const { token } = useAuthStore();

    // Mode State
    const [mode, setMode] = useState<'manual' | 'auto'>('manual');

    // Consumer Data State
    const [consumers, setConsumers] = useState<any[]>([]);
    const [filteredConsumers, setFilteredConsumers] = useState<any[]>([]);

    // Filtering State
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDistrict, setFilterDistrict] = useState('ALL');
    const [filterVillage, setFilterVillage] = useState('ALL');

    // Manual Injection State
    const [formData, setFormData] = useState({
        consumerId: '',
        kwh: '1200',
        voltageR: '240', voltageY: '240', voltageB: '240',
        currentR: '10', currentY: '10', currentB: '10',
        tamperFlags: ''
    });

    // Auto Simulation State
    const [isAutoRunning, setIsAutoRunning] = useState(false);
    const simulationRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Add Consumer Modal State
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [addingConsumer, setAddingConsumer] = useState(false);
    const [newConsumer, setNewConsumer] = useState({
        consumerNumber: '',
        name: '',
        address: '',
        district: '',
        mandal: '',
        locality: '',
        pincode: '',
        feederId: '',
        sanctionedLoadKW: ''
    });

    const uniqueDistricts = Array.from(new Set(consumers.map(c => c.district).filter(Boolean)));
    const uniqueVillages = Array.from(new Set(consumers.map(c => c.locality).filter(Boolean)));

    const fetchConsumers = async () => {
        try {
            const res = await api.get('/consumers');
            setConsumers(res.data);
            setFilteredConsumers(res.data);
            if (res.data.length > 0 && !formData.consumerId) {
                setFormData(prev => ({ ...prev, consumerId: res.data[0]._id || res.data[0].id }));
            }
        } catch (err) {
            console.error("Failed to load consumers", err);
        }
    };

    useEffect(() => {
        if (token) fetchConsumers();
    }, [token]);

    // Apply Filters
    useEffect(() => {
        let result = consumers;
        if (searchQuery) {
            result = result.filter(c => c.consumerNumber.toLowerCase().includes(searchQuery.toLowerCase()) || c.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        if (filterDistrict !== 'ALL') {
            result = result.filter(c => c.district === filterDistrict);
        }
        if (filterVillage !== 'ALL') {
            result = result.filter(c => c.locality === filterVillage);
        }
        setFilteredConsumers(result);
        if (result.length > 0 && !result.find(c => (c._id || c.id) === formData.consumerId)) {
            setFormData(prev => ({ ...prev, consumerId: result[0]._id || result[0].id }));
        }
    }, [searchQuery, filterDistrict, filterVillage, consumers]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNewConsumerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewConsumer({ ...newConsumer, [e.target.name]: e.target.value });
    };

    const handleSimulate = async () => {
        setLoading(true);
        setLogs(prev => [`[${new Date().toLocaleTimeString()}] MANUAL: Sending event...`, ...prev].slice(0, 100));

        try {
            const payload = {
                consumerId: formData.consumerId,
                kwh: Number(formData.kwh),
                voltageR: Number(formData.voltageR), voltageY: Number(formData.voltageY), voltageB: Number(formData.voltageB),
                currentR: Number(formData.currentR), currentY: Number(formData.currentY), currentB: Number(formData.currentB),
                tamperFlags: formData.tamperFlags ? formData.tamperFlags.split(',').map(f => f.trim()) : []
            };

            const res = await api.post('/telemetry/inject', payload);
            if (res.data && res.data.ok) {
                logResponse(res.data, 'MANUAL');
            } else {
                const errMsg = res.data?.message || 'Injection failed';
                setLogs(prev => [`[${new Date().toLocaleTimeString()}] ERROR: ${errMsg}`, ...prev].slice(0, 100));
            }
        } catch (err: any) {
            const status = err.response?.status;
            const msg = err.response?.data?.message || err.message;
            const code = err.response?.data?.code || 'ERROR';
            setLogs(prev => [`[${new Date().toLocaleTimeString()}] ERROR ${status || ''} (${code}): ${msg}`, ...prev].slice(0, 100));
        } finally {
            setLoading(false);
        }
    };

    const logResponse = (data: any, prefix: string) => {
        const { score, alert } = data;
        let logMsg = `[${new Date().toLocaleTimeString()}] RECEIVED: score=${score} | caseCreated=${!!alert}`;
        if (alert) logMsg += ` | caseId=${alert.caseNumber}`;
        setLogs(prev => [logMsg, ...prev].slice(0, 100));
    };

    const toggleAutoSimulation = () => {
        if (isAutoRunning) {
            if (simulationRef.current) clearInterval(simulationRef.current);
            setIsAutoRunning(false);
            setLogs(prev => [`[${new Date().toLocaleTimeString()}] AUTO: Simulation stopped.`, ...prev]);
        } else {
            setIsAutoRunning(true);
            setLogs(prev => [`[${new Date().toLocaleTimeString()}] AUTO: Engine started.`, ...prev]);
            let currentIndex = 0;

            simulationRef.current = setInterval(async () => {
                if (filteredConsumers.length === 0) {
                    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ERROR: No consumers selected in filter.`, ...prev].slice(0, 100));
                    return;
                }

                // Rotate consumers
                const randomConsumer = filteredConsumers[currentIndex % filteredConsumers.length];
                currentIndex++;

                const rand = Math.random();
                let eventType = 'normal';
                if (rand > 0.9) eventType = 'critical'; // 10% critical
                else if (rand > 0.6) eventType = 'high'; // 30% high
                else if (rand > 0.4) eventType = 'medium'; // 20% medium

                let payload = {
                    consumerId: randomConsumer._id || randomConsumer.id,
                    kwh: 500 + Math.random() * 2000,
                    voltageR: 230 + (Math.random() * 10 - 5), voltageY: 230 + (Math.random() * 10 - 5), voltageB: 230 + (Math.random() * 10 - 5),
                    currentR: 10 + Math.random() * 10, currentY: 10 + Math.random() * 10, currentB: 10 + Math.random() * 10,
                    tamperFlags: [] as string[]
                };

                if (eventType === 'critical') {
                    payload.kwh = Math.random() * 5;
                    payload.voltageR = 160 + (Math.random() * 20);
                    payload.currentR = 80 + Math.random() * 40;
                    payload.tamperFlags = Math.random() > 0.5 ? ['MAGNET_INTERFERENCE', 'COVER_OPEN'] : ['METER_BYPASS'];
                } else if (eventType === 'high') {
                    payload.kwh = (Math.random() * 100) + 10;
                    payload.voltageR = 200 + (Math.random() * 10);
                    payload.currentR = 40 + Math.random() * 20;
                    payload.tamperFlags = ['NEUTRAL_TAMPER'];
                } else if (eventType === 'medium') {
                    payload.kwh = 200 + Math.random() * 100;
                    payload.voltageY = 210 + (Math.random() * 5);
                }

                try {
                    setLogs(prev => [`[${new Date().toLocaleTimeString()}] AUTO: SENT -> Event for ${randomConsumer.consumerNumber}`, ...prev].slice(0, 100));
                    const res = await api.post('/telemetry/inject', payload);
                    const { score, alert } = res.data;
                    let logMsg = `[${new Date().toLocaleTimeString()}] AUTO: RECEIVED -> SCORED: ${score}. `;
                    if (alert) logMsg += `🔥 CASE CREATED: ${alert.caseNumber}`;
                    else logMsg += `OK.`;
                    setLogs(prev => [logMsg, ...prev].slice(0, 100));
                } catch (err: any) {
                    const status = err.response?.status;
                    if (status === 429) {
                        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ⏱ AUTO: Rate Limit active for ${randomConsumer.consumerNumber} (Simulator cooldown)`, ...prev].slice(0, 100));
                    } else {
                        const errMsg = err.response?.data?.message || err.message || 'Unknown error';
                        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ERROR ${status || ''}: ${errMsg}`, ...prev].slice(0, 100));
                    }
                }
            }, 6500); // Increased from 3000ms to 6500ms to avoid 429
        }
    };

    useEffect(() => {
        return () => {
            if (simulationRef.current) clearInterval(simulationRef.current);
        };
    }, []);

    // Location Data State
    const [districts, setDistricts] = useState<string[]>([]);
    const [mandals, setMandals] = useState<string[]>([]);
    const [localities, setLocalities] = useState<any[]>([]);

    useEffect(() => {
        const fetchDistricts = async () => {
            try {
                const res = await api.get('/locations/districts');
                setDistricts(res.data);
            } catch (err) {
                console.error("Failed to fetch districts", err);
            }
        };
        if (token) fetchDistricts();
    }, [token]);

    const handleDistrictSelect = async (d: string) => {
        setNewConsumer({ ...newConsumer, district: d, mandal: '', locality: '', pincode: '' });
        setMandals([]);
        setLocalities([]);
        try {
            const res = await api.get(`/locations/mandals/${d}`);
            setMandals(res.data);
        } catch (err) {
            console.error("Failed to fetch mandals", err);
        }
    };

    const handleMandalSelect = async (m: string) => {
        setNewConsumer({ ...newConsumer, mandal: m, locality: '', pincode: '' });
        setLocalities([]);
        try {
            const res = await api.get(`/locations/localities/${m}`);
            setLocalities(res.data);
        } catch (err) {
            console.error("Failed to fetch localities", err);
        }
    };

    const handleLocalitySelect = (locName: string) => {
        const loc = localities.find(l => l.locality === locName);
        setNewConsumer({ ...newConsumer, locality: locName, pincode: loc?.pincode || '' });
    };

    const handleCreateConsumer = async (e: React.FormEvent) => {
        e.preventDefault();
        setAddingConsumer(true);
        try {
            // Construct full address if not provided
            const fullAddress = `${newConsumer.address}, ${newConsumer.locality}, ${newConsumer.mandal}, ${newConsumer.district}, AP - ${newConsumer.pincode}`;
            await api.post('/consumers', { ...newConsumer, address: fullAddress });
            await fetchConsumers();
            setIsAddOpen(false);
            setNewConsumer({ consumerNumber: '', name: '', address: '', district: '', mandal: '', locality: '', pincode: '', feederId: '', sanctionedLoadKW: '' });
            setLogs(prev => [`[${new Date().toLocaleTimeString()}] SYSTEM: New consumer connection registered.`, ...prev]);
        } catch (err: any) {
            setLogs(prev => [`[${new Date().toLocaleTimeString()}] ERROR: Failed to create connection. ${err.response?.data?.message || ''}`, ...prev]);
        } finally {
            setAddingConsumer(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto relative pb-10">
            {/* Disclaimer Overlay (Optional but good for officials) */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Ingestion Console</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Telemetry Simulator for identifying Suspicious Consumer Connections.</p>
                </div>
            </div>

            {/* Top Toolbar */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <Card className="lg:col-span-3 p-4 flex flex-col md:flex-row gap-4 items-center bg-card shadow-sm border">
                    <div className="relative w-full md:w-1/3">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search Consumer No. or Name..." className="pl-9 h-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>
                    <div className="w-full md:w-1/4">
                        <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" value={filterDistrict} onChange={(e) => setFilterDistrict(e.target.value)}>
                            <option value="ALL">All Districts</option>
                            {districts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div className="w-full md:w-1/4">
                        <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" value={filterVillage} onChange={(e) => setFilterVillage(e.target.value)}>
                            <option value="ALL">All Villages/Towns</option>
                            {uniqueVillages.map(v => <option key={v as string} value={v as string}>{v as string}</option>)}
                        </select>
                    </div>
                    <Button variant="outline" size="sm" className="w-full md:w-auto shrink-0 h-9 font-bold bg-red-500/10 hover:bg-red-500/20 text-red-600 border-red-500/20" onClick={async () => {
                        try {
                            setLogs(prev => [`[${new Date().toLocaleTimeString()}] DEMO: SENT -> REQUESTING THREAT...`, ...prev]);
                            const res = await api.post('/telemetry/demo-critical');
                            const { score, alert } = res.data;
                            setLogs(prev => [`[${new Date().toLocaleTimeString()}] RECEIVED: score=${score} | caseCreated=${!!alert} | caseId=${alert?.caseNumber || 'N/A'}`, ...prev]);
                        } catch (err: any) {
                            const status = err.response?.status;
                            const msg = err.response?.data?.message || err.message;
                            setLogs(prev => [`[${new Date().toLocaleTimeString()}] ERROR ${status || ''}: ${msg} | ENDPOINT: /telemetry/demo-critical`, ...prev]);
                        }
                    }}>
                        <Zap className="w-4 h-4 mr-2" />
                        Generate Demo Critical Case
                    </Button>
                    <Button variant="outline" size="sm" className="w-full md:w-auto shrink-0 h-9 font-bold bg-primary/5 hover:bg-primary/10 text-primary border-primary/20" onClick={() => setIsAddOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Consumer
                    </Button>
                </Card>

                <Card className="p-1 flex p-1.5 bg-muted/50 rounded-lg shadow-inner">
                    <button onClick={() => setMode('manual')} className={`flex-1 py-1.5 px-3 rounded-md text-sm font-bold transition-all ${mode === 'manual' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}>
                        Manual Injection
                    </button>
                    <button onClick={() => setMode('auto')} className={`flex-1 py-1.5 px-3 rounded-md text-sm font-bold transition-all ${mode === 'auto' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}>
                        Simulator
                    </button>
                </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">

                {/* Control Panel */}
                <Card className={`shadow-sm border-t-4 transition-colors ${mode === 'manual' ? 'border-t-primary' : 'border-t-blue-500'}`}>
                    <CardHeader className="pb-4">
                        <CardTitle className="text-lg flex items-center gap-2">
                            {mode === 'manual' ? <Database className="w-5 h-5 text-primary" /> : <Zap className="w-5 h-5 text-blue-500" />}
                            {mode === 'manual' ? 'Manual Telemetry Event Injection' : 'Automatic Traffic Simulator'}
                        </CardTitle>
                        <CardDescription>
                            {mode === 'manual'
                                ? 'Send a specific payload to evaluate the Risk Engine.'
                                : 'Flood the ingestion pipeline with randomized events to test automated detection.'}
                        </CardDescription>
                    </CardHeader>

                    {mode === 'manual' ? (
                        <CardContent className="space-y-4 pt-0">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-foreground font-bold">Target Suspected Connection ({filteredConsumers.length} available)</Label>
                                    <select name="consumerId" value={formData.consumerId} onChange={handleChange} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm font-medium focus-visible:ring-1 focus-visible:ring-primary">
                                        {filteredConsumers.map(c => <option key={c._id || c.id} value={c._id || c.id}>{c.name} ({c.consumerNumber})</option>)}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-muted-foreground">Pulse (kWh)</Label>
                                        <Input name="kwh" type="number" value={formData.kwh} onChange={handleChange} placeholder="e.g. 1500" className="h-9 shadow-sm" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-muted-foreground">Tamper Flags</Label>
                                        <Input name="tamperFlags" value={formData.tamperFlags} onChange={handleChange} placeholder="e.g. MAGNET" className="h-9 shadow-sm" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-3 p-3 bg-muted/30 rounded-md border border-border/50">
                                    <div className="space-y-1"><Label className="text-[10px] uppercase font-bold text-muted-foreground">Volts R</Label><Input className="h-8 text-xs" name="voltageR" value={formData.voltageR} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label className="text-[10px] uppercase font-bold text-muted-foreground">Volts Y</Label><Input className="h-8 text-xs" name="voltageY" value={formData.voltageY} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label className="text-[10px] uppercase font-bold text-muted-foreground">Volts B</Label><Input className="h-8 text-xs" name="voltageB" value={formData.voltageB} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label className="text-[10px] uppercase font-bold text-muted-foreground">Amps R</Label><Input className="h-8 text-xs font-bold text-red-600" name="currentR" value={formData.currentR} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label className="text-[10px] uppercase font-bold text-muted-foreground">Amps Y</Label><Input className="h-8 text-xs font-bold text-yellow-600" name="currentY" value={formData.currentY} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label className="text-[10px] uppercase font-bold text-muted-foreground">Amps B</Label><Input className="h-8 text-xs font-bold text-blue-600" name="currentB" value={formData.currentB} onChange={handleChange} /></div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 mb-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const presetValues = {
                                            kwh: '1500',
                                            voltageR: '240', voltageY: '238', voltageB: '241',
                                            currentR: '10', currentY: '11', currentB: '10',
                                            tamperFlags: ''
                                        };
                                        setLogs(prev => [`[${new Date().toLocaleTimeString()}] Preset loaded: NORMAL`, ...prev]);
                                        setFormData({ ...formData, ...presetValues });
                                        setTimeout(handleSimulate, 200);
                                    }}
                                    className="text-[10px] font-bold border-green-200 bg-green-50/30 hover:bg-green-100 uppercase tracking-tighter"
                                >
                                    Normal Event
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const presetValues = {
                                            kwh: '450',
                                            voltageR: '230', voltageY: '235', voltageB: '236',
                                            currentR: '35', currentY: '10', currentB: '12',
                                            tamperFlags: 'NEUTRAL_TAMPER'
                                        };
                                        setLogs(prev => [`[${new Date().toLocaleTimeString()}] Preset loaded: HIGH RISK`, ...prev]);
                                        setFormData({ ...formData, ...presetValues });
                                        setTimeout(handleSimulate, 200);
                                    }}
                                    className="text-[10px] font-bold border-orange-200 bg-orange-50/30 hover:bg-orange-100 uppercase tracking-tighter"
                                >
                                    High Risk
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const presetValues = {
                                            kwh: '4.2',
                                            voltageR: '210', voltageY: '235', voltageB: '238',
                                            currentR: '95', currentY: '12', currentB: '14',
                                            tamperFlags: 'MAGNET_INTERFERENCE, COVER_OPEN'
                                        };
                                        setLogs(prev => [`[${new Date().toLocaleTimeString()}] Preset loaded: THEFT`, ...prev]);
                                        setFormData({ ...formData, ...presetValues });
                                        setTimeout(handleSimulate, 200);
                                    }}
                                    className="text-[10px] font-bold border-red-200 bg-red-50/30 hover:bg-red-100 uppercase tracking-tighter"
                                >
                                    Theft Event
                                </Button>
                            </div>

                            <Button onClick={handleSimulate} disabled={loading || !formData.consumerId || !formData.kwh} className="w-full gap-2 font-bold shadow-md h-12 text-lg" size="default">
                                {loading ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Database className="w-5 h-5" />}
                                Inject Custom Payload
                            </Button>
                        </CardContent>
                    ) : (
                        <CardContent className="space-y-6 pt-6 flex flex-col items-center justify-center py-12">
                            <div className="w-24 h-24 rounded-full bg-blue-500/10 flex items-center justify-center relative mb-4">
                                <Zap className={`w-12 h-12 text-blue-500 ${isAutoRunning ? 'animate-pulse scale-110' : ''} transition-all`} />
                                {isAutoRunning && <span className="absolute inset-0 rounded-full border-[3px] border-blue-500 border-l-transparent animate-spin"></span>}
                            </div>
                            <div className="text-center space-y-2 max-w-sm">
                                <h3 className="font-bold text-lg text-foreground">{isAutoRunning ? 'Automatic Traffic Simulator Active' : 'Simulator Idle'}</h3>
                                <p className="text-sm text-muted-foreground">
                                    Simulating live meter readings to test auto-case generation logic. Output reflects the "running diary" of engine activity.
                                </p>
                            </div>
                            <Button
                                onClick={toggleAutoSimulation}
                                variant={isAutoRunning ? "destructive" : "default"}
                                className={`gap-2 font-bold shadow-lg w-48 ${!isAutoRunning && 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                                size="lg"
                            >
                                {isAutoRunning ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                                {isAutoRunning ? 'Stop Simulator' : 'Start Simulator'}
                            </Button>
                        </CardContent>
                    )}
                </Card>

                {/* Logs Panel */}
                <Card className="shadow-sm flex flex-col border-t-4 border-t-slate-800 h-[600px]">
                    <CardHeader className="border-b bg-card py-4">
                        <CardTitle className="text-sm font-bold flex justify-between items-center text-foreground">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4 text-slate-500" />
                                System Output Logs
                            </div>
                            <span className="px-2 py-0.5 rounded-sm bg-green-500/10 text-green-700 dark:text-green-400 text-[10px] font-black tracking-widest border border-green-500/20">DIARY</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="bg-slate-950 text-slate-300 font-mono text-[11px] overflow-auto flex-1 p-4 rounded-b-lg scroll-smooth">
                        {logs.length === 0 ? (
                            <span className="text-slate-600 italic">Awaiting telemetry logs...</span>
                        ) : (
                            <div className="space-y-1">
                                {logs.map((log, i) => (
                                    <div key={i} className={`leading-relaxed border-b border-white/5 pb-1 ${log.includes('RECEIVED') ? 'text-blue-400' : log.includes('ERROR') ? 'text-red-400 font-bold' : log.includes('CASE CREATED') ? 'text-orange-400 font-bold bg-orange-950/30 -mx-4 px-4 py-1 border-orange-500/30' : log.includes('Rate Limit') ? 'text-yellow-400' : 'text-green-400'}`}>
                                        {log}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Add Consumer Modal */}
            {isAddOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in">
                    <Card className="w-full max-w-xl shadow-2xl border-primary/20 animate-in slide-in-from-bottom-10">
                        <form onSubmit={handleCreateConsumer}>
                            <CardHeader className="bg-muted/40 border-b relative">
                                <Button type="button" variant="ghost" size="icon" className="absolute right-4 top-4 rounded-full" onClick={() => setIsAddOpen(false)}>
                                    <X className="w-4 h-4" />
                                </Button>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-primary" />
                                    Register Suspected Connection
                                </CardTitle>
                                <CardDescription>Enter details to monitor this connection in the smart grid.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5"><Label className="text-xs font-bold">Consumer Number</Label><Input required name="consumerNumber" value={newConsumer.consumerNumber} onChange={(e) => setNewConsumer({ ...newConsumer, consumerNumber: e.target.value })} placeholder="e.g. AP12345" /></div>
                                    <div className="space-y-1.5"><Label className="text-xs font-bold">Owner Name</Label><Input required name="name" value={newConsumer.name} onChange={(e) => setNewConsumer({ ...newConsumer, name: e.target.value })} placeholder="e.g. Raju G." /></div>
                                </div>
                                <div className="space-y-1.5"><Label className="text-xs font-bold">Street / Plot / Landmark</Label><Input required name="address" value={newConsumer.address} onChange={(e) => setNewConsumer({ ...newConsumer, address: e.target.value })} placeholder="e.g. Plot 15, Near Temple" /></div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold">District</Label>
                                        <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" value={newConsumer.district} onChange={(e) => handleDistrictSelect(e.target.value)}>
                                            <option value="">Select District</option>
                                            {districts.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold">Mandal</Label>
                                        <select disabled={!newConsumer.district} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" value={newConsumer.mandal} onChange={(e) => handleMandalSelect(e.target.value)}>
                                            <option value="">Select Mandal</option>
                                            {mandals.map(m => <option key={m} value={m}>{m}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold">Village/Locality</Label>
                                        <select disabled={!newConsumer.mandal} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm" value={newConsumer.locality} onChange={(e) => handleLocalitySelect(e.target.value)}>
                                            <option value="">Select Locality</option>
                                            {localities.map(l => <option key={l.locality} value={l.locality}>{l.locality}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold">Pincode</Label>
                                        <Input readOnly className="bg-muted" name="pincode" value={newConsumer.pincode} placeholder="Auto-filled" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5"><Label className="text-xs font-bold">Feeder ID</Label><Input required name="feederId" value={newConsumer.feederId} onChange={(e) => setNewConsumer({ ...newConsumer, feederId: e.target.value })} placeholder="e.g. FDR-GNT-01" /></div>
                                    <div className="space-y-1.5"><Label className="text-xs font-bold">Sanctioned Load (kW)</Label><Input type="number" required name="sanctionedLoadKW" value={newConsumer.sanctionedLoadKW} onChange={(e) => setNewConsumer({ ...newConsumer, sanctionedLoadKW: e.target.value })} placeholder="e.g. 10" /></div>
                                </div>
                            </CardContent>
                            <CardFooter className="bg-muted/20 border-t p-4 flex justify-end gap-3">
                                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={addingConsumer} className="font-bold gap-2">
                                    {addingConsumer && <RefreshCcw className="w-4 h-4 animate-spin" />}
                                    Register Connection
                                </Button>
                            </CardFooter>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}

