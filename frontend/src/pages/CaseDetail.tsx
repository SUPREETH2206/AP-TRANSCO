import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardFooter, CardDescription, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ShieldAlert, ArrowLeft, Target, ShieldCheck, Hammer, Clock, UserCircle, Activity, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function CaseDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [caseData, setCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { token, user } = useAuthStore();

    const [updating, setUpdating] = useState(false);
    const [actionNote, setActionNote] = useState('');
    const [assigneeId, setAssigneeId] = useState('');
    const [fieldOfficers, setFieldOfficers] = useState<any[]>([]);

    useEffect(() => {
        const fetchCase = async () => {
            if (!token) return;
            try {
                const res = await api.get(`/cases/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setCaseData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchCase();
    }, [id, token]);

    useEffect(() => {
        if (user?.role === 'ADMIN' || user?.role === 'ANALYST') {
            api.get('/users', { headers: { Authorization: `Bearer ${token}` } })
                .then(res => setFieldOfficers(res.data.filter((u: any) => u.role === 'FIELD')))
                .catch(console.error);
        }
    }, [user, token]);

    const performAction = async (status: string) => {
        setUpdating(true);
        try {
            const res = await api.put(`/cases/${id}`, {
                status: status || caseData.status,
                note: actionNote,
                assignedTo: assigneeId || caseData.assignedOfficer?._id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCaseData(res.data);
            setActionNote('');
            alert(`Case updated successfully`);
        } catch (err) {
            console.error(err);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return <div className="p-8 animate-pulse font-medium text-muted-foreground flex justify-center items-center h-[50vh]">Loading Official Investigation...</div>;
    if (!caseData) return <div className="p-8 text-red-500 font-bold mx-auto max-w-4xl text-center">Error: Investigation Record Unavailable or Access Denied</div>;

    const isAdminOrAnalyst = user?.role === 'ADMIN' || user?.role === 'ANALYST';

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            <Button variant="ghost" onClick={() => navigate('/cases')} className="gap-2 mb-2 font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back to Case Repository
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="shadow-sm border-t-8 border-t-primary rounded-t-xl overflow-hidden">
                        <CardHeader className="bg-muted/30 border-b pb-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-3xl font-black tracking-tight text-foreground">{caseData.caseNumber}</h2>
                                    <p className="text-muted-foreground text-sm font-bold mt-1.5 uppercase tracking-widest">{caseData.anomalyType?.replace(/_/g, ' ')}</p>
                                </div>
                                <div className={`px-4 py-1.5 rounded-sm text-xs font-bold uppercase tracking-widest shadow-sm border
                                    ${caseData.status === 'OPEN' ? 'bg-red-500 text-white border-red-600' :
                                        caseData.status === 'FIELD_ASSIGNED' ? 'bg-orange-500 text-white border-orange-600' :
                                            caseData.status === 'VERIFIED' ? 'bg-emerald-500 text-white border-emerald-600' :
                                                'bg-slate-600 text-white border-slate-700'}`}
                                >
                                    {caseData.status?.replace(/_/g, ' ')}
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-6 space-y-8">
                            <div>
                                <h4 className="font-bold text-xs tracking-wider text-muted-foreground uppercase mb-3 px-1">Detected Anomalies</h4>
                                <div className="bg-muted/40 p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
                                    <ul className="list-disc list-inside space-y-1.5">
                                        {caseData.reasons?.map((reason: string, i: number) => (
                                            <li key={i} className="text-foreground font-serif text-sm tracking-wide leading-relaxed">{reason}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-5 bg-card border shadow-sm rounded-xl space-y-4">
                                    <h4 className="font-bold text-[11px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                                        <Target className="w-4 h-4 text-primary" /> Suspected Consumer
                                    </h4>
                                    <div>
                                        <p className="font-bold text-foreground text-lg">{caseData.consumer?.name}</p>
                                        <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">ID: {caseData.consumer?.consumerNumber}</p>
                                        <div className="h-px bg-border w-full my-3"></div>
                                        <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{caseData.consumer?.address}</p>
                                    </div>
                                </div>

                                <div className="p-5 bg-card border shadow-sm rounded-xl flex flex-col justify-between">
                                    <h4 className="font-bold text-[11px] text-muted-foreground uppercase tracking-widest flex items-center gap-2 mb-4">
                                        <ShieldAlert className="w-4 h-4 text-orange-500" /> Threat Assessment
                                    </h4>
                                    <div className="flex items-end gap-2 mb-4">
                                        <p className="font-black text-5xl leading-none text-red-600">{caseData.score}</p>
                                        <span className="text-sm tracking-wider text-muted-foreground uppercase font-bold mb-1">/ 100</span>
                                    </div>
                                    <div className="bg-primary/5 border border-primary/20 rounded-md p-3 mt-auto text-center">
                                        <p className="text-[10px] uppercase tracking-widest font-bold text-primary mb-1">Exposure</p>
                                        <p className="text-xl font-black text-primary">₹{caseData.estimatedLossInr?.toLocaleString() || 0}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-xs tracking-wider text-muted-foreground uppercase mb-4 px-1 flex items-center gap-2">
                                    <Clock className="w-4 h-4" /> Official Timeline
                                </h4>
                                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-1 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                                    <div className="relative pl-6">
                                        <div className="absolute left-0 top-1 w-2 h-2 rounded-full bg-primary ring-4 ring-primary/20"></div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">{new Date(caseData.createdAt).toLocaleString()}</p>
                                        <p className="text-sm font-bold">Investigation Initiated</p>
                                        <p className="text-xs text-muted-foreground mt-1">Automated detection via Vigilance AI engine.</p>
                                    </div>

                                    {caseData.timeline?.map((entry: any, i: number) => (
                                        <div key={i} className="relative pl-6">
                                            <div className="absolute left-0 top-1 w-2 h-2 rounded-full bg-slate-400"></div>
                                            <div className="flex items-center justify-between">
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">{new Date(entry.timestamp).toLocaleString()}</p>
                                                <span className="text-[9px] font-black px-1.5 bg-muted rounded border uppercase tracking-tighter">{entry.status || 'NOTE'}</span>
                                            </div>
                                            <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 font-medium bg-muted/30 p-2 rounded border-l-2 border-slate-500">
                                                {entry.note}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="shadow-sm border-l-4 border-l-blue-600 bg-blue-50/10">
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase tracking-wider">Take Action</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isAdminOrAnalyst && (
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Assign Field Officer</label>
                                    <select
                                        className="w-full text-sm p-2 rounded border bg-background"
                                        value={assigneeId}
                                        onChange={(e) => setAssigneeId(e.target.value)}
                                    >
                                        <option value="">Select Officer...</option>
                                        {fieldOfficers.map(o => (
                                            <option key={o._id} value={o._id}>{o.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-muted-foreground uppercase">Action Note / Observation</label>
                                <textarea
                                    className="w-full p-2 text-sm rounded border bg-background h-24 resize-none"
                                    placeholder="Enter timeline update..."
                                    value={actionNote}
                                    onChange={(e) => setActionNote(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2 pt-2">
                                {isAdminOrAnalyst ? (
                                    <>
                                        <Button
                                            className="w-full font-bold h-11 bg-orange-600 hover:bg-orange-700 text-white"
                                            onClick={() => performAction('FIELD_ASSIGNED')}
                                            disabled={updating || !assigneeId}
                                        >
                                            <Target className="w-4 h-4 mr-2" /> Dispatch Officer
                                        </Button>
                                        <Button
                                            className="w-full font-bold h-11 bg-emerald-600 hover:bg-emerald-700 text-white"
                                            onClick={() => performAction('CLOSED')}
                                            disabled={updating}
                                        >
                                            Verify & Close File
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        className="w-full font-bold h-11 bg-emerald-600 hover:bg-emerald-700 text-white"
                                        onClick={() => performAction('VERIFIED')}
                                        disabled={updating}
                                    >
                                        Submit Inspection Report
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase tracking-wider">Assigned Personnel</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {caseData.assignedOfficer ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black uppercase shadow-inner">
                                        {caseData.assignedOfficer.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">{caseData.assignedOfficer.name}</p>
                                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{caseData.assignedOfficer.role} Officer</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground font-medium italic">No personnel assigned to this investigation yet.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
