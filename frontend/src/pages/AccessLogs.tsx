import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Download, Trash2, Filter } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function AccessLogs() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await api.get('/access-logs', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setLogs(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const handleClearLogs = async () => {
        if (!window.confirm("Are you sure you want to clear all system logs? This action is permanent.")) return;
        try {
            await api.delete('/access-logs', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            await fetchLogs();
            alert("Logs cleared successfully.");
        } catch (err) {
            console.error(err);
            alert("Failed to clear logs.");
        }
    };

    const handleExportCSV = () => {
        const headers = ["Timestamp", "User", "Role", "Action", "Resource", "IP Address"];
        const rows = filteredLogs.map(l => [
            new Date(l.timestamp).toISOString(),
            l.userId?.name || 'SYSTEM',
            l.userId?.role || 'N/A',
            l.action,
            l.resource || '',
            l.ipAddress || ''
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `ap_transco_access_logs_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredLogs = logs.filter(l =>
        l.action.toLowerCase().includes(search.toLowerCase()) ||
        l.resource?.toLowerCase().includes(search.toLowerCase()) ||
        l.userId?.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">System Access Logs</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Immutable audit trail of administrative actions.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2 font-bold" onClick={handleExportCSV} disabled={logs.length === 0}>
                        <Download className="w-4 h-4" /> Export CSV
                    </Button>
                    <Button variant="destructive" size="sm" className="gap-2 font-bold" onClick={handleClearLogs} disabled={logs.length === 0}>
                        <Trash2 className="w-4 h-4" /> Clear Logs
                    </Button>
                </div>
            </div>

            <Card className="shadow-sm border-l-4 border-l-slate-700 overflow-hidden">
                <div className="p-4 border-b bg-muted/20 flex gap-4 items-center">
                    <div className="relative flex-1 max-w-sm">
                        <Filter className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                        <Input
                            placeholder="Filter logs by action, user or resource..."
                            className="pl-9 h-9"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-900">
                            <TableRow className="hover:bg-slate-900 border-b-slate-800">
                                <TableHead className="text-slate-300 font-bold w-[180px]">Timestamp</TableHead>
                                <TableHead className="text-slate-300 font-bold">Officer / User</TableHead>
                                <TableHead className="text-slate-300 font-bold w-[120px]">Action</TableHead>
                                <TableHead className="text-slate-300 font-bold">Resource / Target</TableHead>
                                <TableHead className="text-slate-300 font-bold text-right">IP Address</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 font-medium text-muted-foreground">Retrieving secure logs...</TableCell>
                                </TableRow>
                            ) : filteredLogs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 font-medium text-muted-foreground">No matching logs found.</TableCell>
                                </TableRow>
                            ) : (
                                filteredLogs.map((log) => (
                                    <TableRow key={log._id}>
                                        <TableCell className="font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</TableCell>
                                        <TableCell className="font-semibold text-sm">
                                            {log.userId?.name || 'SYSTEM_PROC'}
                                            <div className="text-xs text-muted-foreground font-normal">{log.userId?.email || 'N/A'}</div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 text-xs font-bold ring-1 ring-slate-200 dark:ring-slate-700">
                                                {log.action}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-sm font-medium">{log.resource}</TableCell>
                                        <TableCell className="text-right font-mono text-xs opacity-70">{log.ipAddress}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
