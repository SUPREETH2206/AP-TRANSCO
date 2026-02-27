import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../components/ThemeProvider';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Zap, ShieldCheck, Cpu, ArrowRight, AlertTriangle } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const { setTheme } = useTheme();

    useEffect(() => {
        // Force light theme on landing page for branding
        setTheme('light');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Priority Health Check Hook prior to hitting auth
            try {
                await api.get('/health');
            } catch (healthError) {
                setError('Backend offline. Start server.');
                setIsLoading(false);
                return;
            }

            const res = await api.post('/auth/login', { email, password });
            login(res.data.user, res.data.token);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed. Check server connection.');
        } finally {
            setIsLoading(false);
        }
    };

    const loadDemo = (role: 'admin' | 'analyst' | 'field') => {
        setEmail(`${role}@aptransco.gov.in`);
        setPassword(`${role}123`);
    };

    return (
        <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white text-slate-800 font-sans">
            {/* Light Multicolor Liquid / Blur Background */}
            <div className="absolute top-0 left-0 w-full h-full bg-slate-50/50 z-0 pointer-events-none"></div>
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-200/50 blur-[100px] animate-pulse pointer-events-none" style={{ animationDuration: '6s' }}></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-amber-200/40 blur-[100px] animate-pulse pointer-events-none" style={{ animationDuration: '8s' }}></div>
            <div className="absolute top-[20%] right-[10%] w-[400px] h-[400px] rounded-full bg-green-200/40 blur-[80px] animate-pulse pointer-events-none" style={{ animationDuration: '7s' }}></div>

            <div className="relative z-10 w-full max-w-[1100px] p-4 lg:p-8">

                {/* Government Details Header Region */}
                <div className="mb-6 text-center space-y-2">
                    <h2 className="text-sm font-bold tracking-widest text-slate-500 uppercase">Government of Andhra Pradesh</h2>
                    <p className="text-xs text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
                        This is a restricted access portal for the AP TRANSCO Power Theft Intelligence System.
                        Unauthorized access, modification, or distribution of vigilance data is strictly prohibited and subject to legal prosecution under the Information Technology Act.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden rounded-[2rem] border border-white bg-white/60 backdrop-blur-2xl relative">

                    {/* Left: Branding & Graphic panel */}
                    <div className="relative flex flex-col justify-center p-10 lg:p-12 lg:w-5/12 border-b lg:border-b-0 lg:border-r border-slate-100 bg-gradient-to-br from-blue-50/80 to-indigo-50/90 overflow-hidden">

                        <div className="relative z-10 flex flex-col items-start space-y-6">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 p-px shadow-[0_10px_20px_rgba(37,99,235,0.2)]">
                                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-white">
                                    <Zap className="h-8 w-8 text-blue-600 fill-blue-600/10 stroke-[1.5]" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 lg:text-4xl drop-shadow-sm whitespace-nowrap">AP TRANSCO</h1>
                                <p className="mt-2 text-lg font-bold text-blue-600">Power Theft Intelligence</p>
                            </div>
                            <div className="space-y-4 pt-6 text-sm text-slate-600 w-full">
                                <div className="flex items-center gap-4 bg-white/60 p-3 rounded-xl border border-white shadow-sm">
                                    <ShieldCheck className="h-5 w-5 text-green-500 shrink-0" />
                                    <span className="font-semibold text-slate-700">Official State Vigilance Network</span>
                                </div>
                                <div className="flex items-center gap-4 bg-white/60 p-3 rounded-xl border border-white shadow-sm">
                                    <Cpu className="h-5 w-5 text-indigo-500 shrink-0" />
                                    <span className="font-semibold text-slate-700">AI-Assisted Loss Detection Engine</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Login Form */}
                    <div className="flex flex-col justify-center p-8 sm:p-12 lg:w-7/12 relative bg-white/50 lg:bg-transparent">
                        <div className="relative z-10 w-full max-w-[420px] mx-auto space-y-8">
                            <div>
                                <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Officer Sign-In</h2>
                                <p className="text-sm font-medium text-slate-500 mt-1.5">Enter your department credentials to securely access the command intelligence dashboard.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {error && (
                                    <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-600 animate-in fade-in slide-in-from-top-2">
                                        <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                <div className="space-y-2.5">
                                    <Label htmlFor="email" className="text-[11px] uppercase tracking-widest text-slate-500 font-bold ml-1">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="officer@aptransco.gov.in"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-14 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 rounded-xl transition-all shadow-sm px-4 font-medium"
                                    />
                                </div>

                                <div className="space-y-2.5">
                                    <Label htmlFor="password" className="text-[11px] uppercase tracking-widest text-slate-500 font-bold ml-1">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="h-14 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 rounded-xl transition-all shadow-sm px-4 font-medium"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="group relative flex h-14 mt-6 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 font-bold tracking-wide text-white transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(37,99,235,0.3)] active:translate-y-0"
                                >
                                    <span className="relative z-10 flex items-center gap-2 text-[15px]">
                                        {isLoading ? 'Authenticating...' : 'Secure Login'}
                                        {!isLoading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                                    </span>
                                </Button>
                            </form>

                            {/* Clickable Demo Accounts */}
                            <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50/50 p-5 shadow-sm">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-4 flex items-center gap-2 ml-1">
                                    Demo Credentials
                                    <span className="text-slate-400 capitalize -ml-1 tracking-normal">(Click to autofill)</span>
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {[
                                        { role: 'admin', label: 'Admin (Full)', email: 'admin@aptransco.gov.in', pass: 'admin123' },
                                        { role: 'analyst', label: 'Analyst (Vigilance)', email: 'analyst@aptransco.gov.in', pass: 'analyst123' },
                                        { role: 'field', label: 'Field (Ops)', email: 'field@aptransco.gov.in', pass: 'field123' }
                                    ].map((acc) => (
                                        <button
                                            key={acc.role}
                                            onClick={() => loadDemo(acc.role as any)}
                                            className="flex flex-col items-start rounded-xl border border-blue-200 bg-white p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                            type="button"
                                            title="Click to copy and fill credentials"
                                        >
                                            <span className="font-bold text-slate-800 text-sm mb-1">{acc.label}</span>
                                            <span className="text-[10px] font-semibold text-slate-500 truncate w-full">{acc.email}</span>
                                            <span className="text-[10px] font-semibold text-slate-400 mt-0.5">pwd: {acc.pass}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
