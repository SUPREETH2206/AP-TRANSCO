import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Plus, X } from 'lucide-react';
import { Input } from '../components/ui/input';
import { useAuthStore } from '../store/authStore';

export default function UsersList() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newUserData, setNewUserData] = useState({ name: '', email: '', password: '', role: 'ANALYST', department: 'Vigilance' });
    const { token } = useAuthStore();

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchUsers();
    }, [token]);

    const handleAutoProvision = async () => {
        try {
            setLoading(true);
            await api.post('/users', {
                name: `Demo User ${Math.floor(Math.random() * 1000)}`,
                email: `demo${Math.floor(Math.random() * 1000)}@aptransco.gov.in`,
                password: 'password123',
                role: 'ANALYST',
                department: 'Vigilance'
            }, { headers: { Authorization: `Bearer ${token}` } });
            await fetchUsers();
            alert("Auto-Provisioned Demo User Successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to auto-provision user.");
        } finally {
            setLoading(false);
        }
    };

    const handleManualSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            await api.post('/users', newUserData, { headers: { Authorization: `Bearer ${token}` } });
            await fetchUsers();
            setShowModal(false);
            setNewUserData({ name: '', email: '', password: '', role: 'ANALYST', department: 'Vigilance' });
            alert("User created successfully");
        } catch (err: any) {
            console.error(err);
            alert("Failed to create user: " + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Personnel Directory</h2>
                    <p className="text-muted-foreground text-sm font-medium mt-1">Manage platform access for AP Transco divisions.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleAutoProvision} className="gap-2 font-bold shadow-sm">
                        Auto Demo
                    </Button>
                    <Button onClick={() => setShowModal(true)} className="gap-2 font-bold shadow-md">
                        <Plus className="w-4 h-4" /> Provision User
                    </Button>
                </div>
            </div>

            <Card className="shadow-sm">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow>
                                <TableHead className="font-bold text-foreground">Officer Name</TableHead>
                                <TableHead className="font-bold text-foreground">Department</TableHead>
                                <TableHead className="font-bold text-foreground">Clearance Role</TableHead>
                                <TableHead className="text-right font-bold text-foreground">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8 font-medium text-muted-foreground">Loading Personnel...</TableCell>
                                </TableRow>
                            ) : (
                                users.map((u) => (
                                    <TableRow key={u._id}>
                                        <TableCell>
                                            <div className="font-semibold text-foreground text-sm">{u.name}</div>
                                            <div className="text-xs text-muted-foreground">{u.email}</div>
                                        </TableCell>
                                        <TableCell className="text-sm font-medium">{u.department}</TableCell>
                                        <TableCell>
                                            <span className={`inline-flex items-center px-2 py-0.5 border rounded text-xs font-bold tracking-wide
                        ${u.role === 'ADMIN' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-muted text-foreground border-border'}
                      `}>
                                                {u.role}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="font-semibold text-red-600 hover:text-red-700 hover:bg-red-50"
                                                disabled={u.role === 'ADMIN' || !u.isActive}
                                                onClick={async () => {
                                                    if (window.confirm(`Revoke access for ${u.name}?`)) {
                                                        try {
                                                            setLoading(true);
                                                            await api.patch(`/users/${u._id}/revoke`, {}, {
                                                                headers: { Authorization: `Bearer ${token}` }
                                                            });
                                                            await fetchUsers();
                                                        } catch (err) {
                                                            console.error("Revoke failed", err);
                                                            alert("Failed to revoke access");
                                                        } finally {
                                                            setLoading(false);
                                                        }
                                                    }
                                                }}
                                            >
                                                {u.isActive === false ? 'Revoked' : 'Revoke'}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Manual Provision Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-md shadow-2xl animate-in zoom-in-95 border-primary/20">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h3 className="text-xl font-bold">Provision New Officer</h3>
                            <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}><X className="w-4 h-4" /></Button>
                        </div>
                        <form onSubmit={handleManualSubmit}>
                            <CardContent className="p-6 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-foreground">Full Name</label>
                                    <Input required value={newUserData.name} onChange={e => setNewUserData({ ...newUserData, name: e.target.value })} placeholder="e.g. Rahul Sharma" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-foreground">Govt Email Address</label>
                                    <Input required type="email" value={newUserData.email} onChange={e => setNewUserData({ ...newUserData, email: e.target.value })} placeholder="e.g. name@aptransco.gov.in" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-foreground">Temporary Password</label>
                                    <Input required type="password" value={newUserData.password} onChange={e => setNewUserData({ ...newUserData, password: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-foreground">Clearance Role</label>
                                    <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        value={newUserData.role} onChange={e => setNewUserData({ ...newUserData, role: e.target.value })}>
                                        <option value="ANALYST">Vigilance Analyst</option>
                                        <option value="FIELD">Field Officer</option>
                                        <option value="ADMIN">System Administrator</option>
                                    </select>
                                </div>
                            </CardContent>
                            <div className="p-6 border-t bg-muted/20 flex justify-end gap-3 z-50 relative pointer-events-auto">
                                <Button type="button" variant="outline" onClick={() => setShowModal(false)} className="font-bold relative z-50 cursor-pointer pointer-events-auto">Cancel</Button>
                                <Button type="submit" disabled={loading} className="font-bold relative z-50 cursor-pointer pointer-events-auto shadow-md">Create Account</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
