import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import {
    Building2, ShieldCheck, Activity, Map as MapIcon,
    ChevronRight, Briefcase, Zap, Search, Bell, Lock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../components/ThemeProvider';
import { useEffect } from 'react';

export default function Landing() {
    const navigate = useNavigate();
    const { setTheme } = useTheme();

    useEffect(() => {
        setTheme('light');
    }, [setTheme]);
    const containerVariants: any = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
            }
        }
    };

    const itemVariants: any = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: 0.5, ease: "easeOut" }
        }
    };

    return (
        <div className="min-h-screen flex flex-col font-sans selection:bg-primary/20 overflow-x-hidden relative">
            {/* Background Layers */}
            <div className="fixed inset-0 bg-grid-pts opacity-[0.03] pointer-events-none z-0" />

            {/* Header */}
            <header className="border-b bg-card/60 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
                <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex items-center gap-3"
                    >
                        <div className="w-10 h-10 bg-primary/10 border border-primary/20 text-primary rounded-xl flex items-center justify-center shadow-inner">
                            <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-foreground tracking-tight leading-none">AP TRANSCO</h1>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.1em] mt-1">State Govt of Andhra Pradesh</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex items-center gap-3"
                    >
                        <Link to="/login">
                            <Button variant="ghost" className="font-semibold text-sm hover:bg-primary/5">Staff Login</Button>
                        </Link>
                        <Link to="/login">
                            <Button className="font-bold text-sm shadow-xl shadow-primary/20 rounded-full px-6 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95">
                                Secure Access <ChevronRight className="w-4 h-4 ml-1.5" />
                            </Button>
                        </Link>
                    </motion.div>
                </div>
            </header>

            <main className="flex-1 relative z-10">
                {/* Hero Section */}
                <section className="relative pt-20 pb-24 md:pt-32 md:pb-40 overflow-hidden">
                    <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="text-left max-w-2xl"
                        >
                            <motion.div variants={itemVariants} className="inline-flex items-center px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
                                <ShieldCheck className="w-4 h-4 mr-2 text-primary" />
                                State Vigilance & Security Division
                                <div className="ml-2 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            </motion.div>

                            <motion.h2 variants={itemVariants} className="text-5xl md:text-7xl font-black text-foreground tracking-tighter mb-8 leading-[0.95] drop-shadow-sm">
                                Power Theft <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-600 to-indigo-600">Intelligence</span> System
                            </motion.h2>

                            <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed font-medium">
                                Advanced, AI-driven analytics deployed across the state grid to detect, locate, and mitigate illegal power extraction in real-time.
                            </motion.p>

                            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4">
                                <Link to="/login" className="w-full sm:w-auto">
                                    <Button size="lg" className="h-14 px-10 text-lg font-bold shadow-2xl shadow-primary/30 w-full rounded-full transition-transform hover:-translate-y-1">
                                        Enter Command Center
                                    </Button>
                                </Link>
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="h-14 px-8 text-lg font-semibold rounded-full border-primary/20 hover:bg-primary/5 w-full sm:w-auto"
                                    onClick={() => navigate('/standards')}
                                >
                                    View Grid Standards
                                </Button>
                            </motion.div>

                            <motion.div variants={itemVariants} className="mt-12 flex items-center gap-6 text-muted-foreground/60">
                                <div className="flex -space-x-3">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-card flex items-center justify-center overflow-hidden">
                                            <div className={`w-full h-full bg-primary/${i * 20}`} />
                                        </div>
                                    ))}
                                </div>
                                <span className="text-sm font-bold tracking-tight">Protecting 20M+ Statewide Connections</span>
                            </motion.div>
                        </motion.div>

                        {/* Professional Hero Illustration */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                            className="relative hidden lg:block"
                        >
                            <div className="absolute inset-0 bg-primary/10 blur-[120px] rounded-full -z-10 animate-pulse" />
                            <svg viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-[500px] drop-shadow-2xl">
                                {/* Grid Network */}
                                <circle cx="250" cy="250" r="180" stroke="currentColor" className="text-primary/10" strokeWidth="2" strokeDasharray="10 10" />
                                <circle cx="250" cy="250" r="120" stroke="currentColor" className="text-primary/10" strokeWidth="2" strokeDasharray="5 5" />

                                {/* Connectors */}
                                <line x1="250" y1="70" x2="250" y2="430" stroke="currentColor" className="text-primary/20" strokeWidth="2" />
                                <line x1="70" y1="250" x2="430" y2="250" stroke="currentColor" className="text-primary/20" strokeWidth="2" />

                                {/* Central Hub */}
                                <rect x="210" y="210" width="80" height="80" rx="16" className="fill-primary" />
                                <path d="M235 230L235 270L265 250L235 230Z" fill="white" />

                                {/* Pins & Nodes */}
                                <g className="animate-bounce" style={{ animationDuration: '3s' }}>
                                    <path d="M120 180L130 200L110 200L120 180Z" className="fill-primary/60" />
                                    <circle cx="120" cy="195" r="4" fill="currentColor" className="text-primary" />
                                </g>
                                <g className="animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
                                    <path d="M380 320L390 340L370 340L380 320Z" className="fill-amber-500/60" />
                                    <circle cx="380" cy="335" r="4" className="text-amber-500" fill="currentColor" />
                                </g>
                                <g className="animate-bounce" style={{ animationDuration: '5s', animationDelay: '0.5s' }}>
                                    <path d="M400 150L410 170L390 170L400 150Z" className="fill-emerald-500/60" />
                                    <circle cx="400" cy="165" r="4" className="text-emerald-500" fill="currentColor" />
                                </g>

                                {/* Floating Tech Circles */}
                                <circle cx="440" cy="440" r="20" className="fill-primary/10" />
                                <Lock className="w-10 h-10 text-primary/30" x="420" y="420" />
                            </svg>
                        </motion.div>
                    </div>
                </section>

                {/* Integration Badges */}
                <div className="py-12 border-y bg-muted/20 backdrop-blur-sm overflow-hidden">
                    <div className="container mx-auto px-6 flex flex-wrap justify-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                        <div className="flex items-center gap-2 font-black italic tracking-tighter text-xl">AP TRANSCO</div>
                        <div className="flex items-center gap-2 font-black italic tracking-tighter text-xl">STATE VIGILANCE</div>
                        <div className="flex items-center gap-2 font-black italic tracking-tighter text-xl">POWER GRID</div>
                        <div className="flex items-center gap-2 font-black italic tracking-tighter text-xl">VIGILANCE AI</div>
                    </div>
                </div>

                {/* Features Section */}
                <section className="py-24 md:py-32 relative">
                    <div className="container mx-auto px-6">
                        <div className="text-center max-w-3xl mx-auto mb-20">
                            <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-4">Tactical Advantages</h3>
                            <h4 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-none mb-6">Built for Enforcment & Recovery</h4>
                            <p className="text-muted-foreground text-lg italic">Strategic tools designed to maintain grid integrity and legal accountability.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            <FeatureCard
                                icon={<Activity className="w-8 h-8" />}
                                title="Real-time Telemetry"
                                description="Continuous monitoring of line loads and phase synchronization to detect physical meter bypass or hardware tampering."
                                delay={0.1}
                            />
                            <FeatureCard
                                icon={<Lock className="w-8 h-8" />}
                                title="Encrypted Evidence"
                                description="Tamper-proof logging of anomaly events providing field officers with court-admissible data and consumption baselines."
                                delay={0.2}
                            />
                            <FeatureCard
                                icon={<MapIcon className="w-8 h-8" />}
                                title="Spatial Intelligence"
                                description="Heatmap analysis of loss-heavy mandals, allowing rapid deployment of vigilance squads to high-risk zones."
                                delay={0.3}
                            />
                        </div>
                    </div>
                </section>

                {/* How it Works Section */}
                <section className="py-24 md:py-32 bg-primary/5 border-y">
                    <div className="container mx-auto px-6">
                        <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-20">
                            <div className="text-left">
                                <h3 className="text-3xl font-black text-foreground tracking-tight mb-2">Protocol Lifecycle</h3>
                                <p className="text-muted-foreground">Standard operating procedure from detection to recovery.</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-12 relative">
                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-primary/10 -translate-y-1/2 hidden md:block -z-10" />

                            <Step
                                number="01"
                                title="Data Ingestion"
                                desc="High-frequency sub-station and consumer meter telemetry is processed by PTIS Risk Engine."
                            />
                            <Step
                                number="02"
                                title="Autonomous Scrutiny"
                                desc="ML models compare live usage against 180/365-day baselines to flag suspicious connections."
                            />
                            <Step
                                number="03"
                                title="Field Enforcement"
                                desc="Vigilance teams are dispatched via Spatial Command Center for on-site verification and closure."
                            />
                        </div>
                    </div>
                </section>

                {/* Call to Action */}
                <section className="py-24 md:py-32">
                    <div className="container mx-auto px-6">
                        <div className="bg-primary rounded-[2.5rem] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl">
                            <div className="absolute inset-0 bg-grid-pts opacity-10 pointer-events-none" />
                            <div className="relative z-10 max-w-3xl mx-auto">
                                <h3 className="text-4xl md:text-6xl font-black text-primary-foreground tracking-tight mb-8">Ready to secure the grid?</h3>
                                <p className="text-primary-foreground/70 text-lg mb-12 font-medium">Authorized personnel only. Access requires valid state credentials and 2FA authentication.</p>
                                <Link to="/login">
                                    <Button size="lg" variant="secondary" className="h-16 px-12 text-xl font-black rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-transform">
                                        Access Staff Portal
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Premium Footer */}
            <footer className="bg-card pt-20 pb-10 border-t">
                <div className="container mx-auto px-6">
                    <div className="grid md:grid-cols-4 gap-12 mb-20">
                        <div className="col-span-2">
                            <div className="flex items-center gap-3 mb-6">
                                <Building2 className="w-8 h-8 text-primary" />
                                <h4 className="text-2xl font-black tracking-tighter">AP TRANSCO</h4>
                            </div>
                            <p className="text-muted-foreground max-w-sm leading-relaxed font-medium">
                                The official Power Theft Intelligence System of Andhra Pradesh.
                                Committed to technical excellence and grid security.
                            </p>
                        </div>
                        <div>
                            <h5 className="font-bold text-foreground mb-6">Internal Systems</h5>
                            <ul className="space-y-4 text-muted-foreground font-medium text-sm">
                                <li><Link to="/login" className="hover:text-primary transition-colors">Vigilance Dashboard</Link></li>
                                <li><Link to="/login" className="hover:text-primary transition-colors">Command Center</Link></li>
                                <li><Link to="/login" className="hover:text-primary transition-colors">Recovery Tracking</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h5 className="font-bold text-foreground mb-6">Support & Legal</h5>
                            <ul className="space-y-4 text-muted-foreground font-medium text-sm">
                                <li><span className="hover:text-primary transition-colors cursor-pointer">System Status</span></li>
                                <li><span className="hover:text-primary transition-colors cursor-pointer">Terms of Use</span></li>
                                <li><span className="hover:text-primary transition-colors cursor-pointer">IT Act Compliance</span></li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-10 border-t border-primary/5 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="text-xs text-muted-foreground font-bold tracking-widest uppercase opacity-60">
                            © 2026 AP TRANSCO · GOVT OF ANDHRA PRADESH · VERSION 8.4.2-PRO
                        </div>
                        <div className="flex items-center gap-4 text-muted-foreground/40 font-black italic">
                            SECURE STATE NETWORK
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay }}
            whileHover={{ y: -8 }}
            className="group bg-card p-10 rounded-3xl border border-primary/10 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.1] transition-opacity">
                {icon}
            </div>
            <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mb-8 text-primary shadow-inner border border-primary/5 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                {icon}
            </div>
            <h4 className="text-2xl font-black text-foreground mb-4 tracking-tight">{title}</h4>
            <p className="text-muted-foreground leading-relaxed font-medium">{description}</p>
        </motion.div>
    );
}

function Step({ number, title, desc }: { number: string, title: string, desc: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-card p-8 rounded-[2rem] shadow-lg border border-primary/5 hover:border-primary/20 transition-all group"
        >
            <div className="text-6xl font-black text-primary/5 group-hover:text-primary/10 transition-colors mb-4">{number}</div>
            <h5 className="text-xl font-black text-foreground mb-3 tracking-tight">{title}</h5>
            <p className="text-muted-foreground text-sm leading-relaxed font-medium italic">{desc}</p>
        </motion.div>
    );
}
