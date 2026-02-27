import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Shield, Zap, FileText, AlertTriangle, Building2, Scale } from "lucide-react";
import { motion } from "framer-motion";

export default function GridStandards() {
    const standards = [
        { parameter: "Input Voltage (Nominal)", value: "240V (Single), 415V (Three-Phase)", tolerance: "±6%", category: "Operating" },
        { parameter: "Frequency Range", value: "49.5Hz - 50.2Hz", tolerance: "Strict Compliance", category: "Grid Stability" },
        { parameter: "Current Imbalance", value: "Max 10% between phases", tolerance: "Threshold for Anomaly", category: "Risk Engine" },
        { parameter: "Tamper Threshold", value: "Magnet Interference > 0.5 Tesla", tolerance: "Instant Case Generation", category: "Enforcement" },
        { parameter: "Sanctioned Load Exceedance", value: "> 120% for 30 mins", tolerance: "Auto-Alert", category: "Billing" },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
            {/* Nav / Header */}
            <div className="bg-primary pt-16 pb-32 px-6 overflow-hidden relative">
                <div className="absolute inset-0 bg-grid-pts opacity-10 pointer-events-none" />
                <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row justify-between items-end gap-6">
                    <div className="space-y-4">
                        <Badge className="bg-white/10 hover:bg-white/20 text-white border-white/20 px-3 py-1 uppercase tracking-widest text-[10px] font-black">Official Regulatory Reference</Badge>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter">AP State Grid <br /><span className="text-blue-200">Standards & Compliance</span></h1>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-20 space-y-8">
                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="bg-white dark:bg-slate-900 border-none shadow-2xl shadow-slate-200/50 dark:shadow-none">
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                                <Shield className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-lg font-bold">IT Act 2000 Compliance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground leading-relaxed italic">Section 66 (C) regarding data theft and unauthorized access protocols applied to all sensor telemetry.</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white dark:bg-slate-900 border-none shadow-2xl shadow-slate-200/50 dark:shadow-none">
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
                                <Scale className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-lg font-bold">ERC Regulations</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground leading-relaxed italic">Electricity Regulatory Commission guidelines for theft estimation (Loss Estimate) based on sanctioned load.</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white dark:bg-slate-900 border-none shadow-2xl shadow-slate-200/50 dark:shadow-none">
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
                                <Zap className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-lg font-bold">Technical Guardrails</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground leading-relaxed italic">Hardcoded logic for 'Voltage Standard Violation' (+20 points) in the Risk Intelligence engine.</p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="overflow-hidden border-none shadow-xl">
                    <CardHeader className="bg-slate-900 text-white p-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-black tracking-tight">Technical Data Parameters</CardTitle>
                                <p className="text-slate-400 text-sm mt-1">Operational boundaries for anomaly detection and alert prioritization.</p>
                            </div>
                            <FileText className="w-10 h-10 text-slate-700" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-slate-50 dark:bg-slate-800">
                                <TableRow>
                                    <TableHead className="font-bold uppercase tracking-widest text-[10px] pl-8 py-6">Parameter</TableHead>
                                    <TableHead className="font-bold uppercase tracking-widest text-[10px]">Standard Value</TableHead>
                                    <TableHead className="font-bold uppercase tracking-widest text-[10px]">Tolerance / Threshold</TableHead>
                                    <TableHead className="font-bold uppercase tracking-widest text-[10px]">Category</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {standards.map((s, idx) => (
                                    <TableRow key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                        <TableCell className="font-bold text-slate-900 dark:text-slate-100 pl-8 py-6">{s.parameter}</TableCell>
                                        <TableCell><Badge variant="outline" className="font-mono text-xs">{s.value}</Badge></TableCell>
                                        <TableCell className="font-medium text-slate-600 dark:text-slate-400">{s.tolerance}</TableCell>
                                        <TableCell>
                                            <Badge className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[9px] uppercase tracking-tighter shadow-md">
                                                {s.category}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8">
                    <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center text-red-600 shrink-0">
                        <AlertTriangle className="w-10 h-10" />
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-xl font-black text-red-900 dark:text-red-400 tracking-tight">Critical Anomaly Notification (C.A.N) Protocol</h4>
                        <p className="text-sm text-red-700/80 dark:text-red-400/60 leading-relaxed font-medium">In accordance with G.O. Ms No. 42, any risk score exceeding 85 requires mandatory field mobilization within 6 hours. Failures in reporting will be categorized under grid negligence acts.</p>
                    </div>
                </div>
            </div>

            <footer className="mt-20 border-t pt-10 px-6 container mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-muted-foreground text-[10px] font-black uppercase tracking-widest opacity-50">
                    <div>AP TRANSCO Grid Security Division</div>
                    <div>Digital Regulatory Interface v1.02</div>
                </div>
            </footer>
        </div>
    );
}
