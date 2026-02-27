import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
    Building2,
    LayoutDashboard,
    Map as MapIcon,
    Briefcase,
    UploadCloud,
    Users,
    FileText,
    Settings,
    LogOut,
    Moon,
    Sun,
    History
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { ChatbotWidget } from "./ChatbotWidget";

export default function Layout() {
    const { user, logout } = useAuthStore();
    const location = useLocation();
    const navigate = useNavigate();

    const HIDE_CHAT_ON = ["/", "/login"];
    const hideChat = HIDE_CHAT_ON.includes(location.pathname);

    const navItems = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, roles: ['ADMIN', 'ANALYST', 'FIELD'] },
        { name: "Command Center", path: "/command-center", icon: MapIcon, roles: ['ADMIN', 'ANALYST', 'FIELD'] },
        { name: "Cases", path: "/cases", icon: Briefcase, roles: ['ADMIN', 'ANALYST', 'FIELD'] },
        { name: "Ingestion Console", path: "/ingest", icon: UploadCloud, roles: ['ADMIN', 'ANALYST'] },
        { name: "Consumer History", path: "/history", icon: History, roles: ['ADMIN', 'ANALYST', 'FIELD'] },
        { name: "Access Logs", path: "/access-logs", icon: FileText, roles: ['ADMIN'] },
        { name: "Users", path: "/users", icon: Users, roles: ['ADMIN'] },
        { name: "Grid Standards", path: "/standards", icon: FileText, roles: ['ADMIN', 'ANALYST', 'FIELD'] },
        { name: "Alerts & Notifications", path: "/settings", icon: Settings, roles: ['ADMIN', 'ANALYST', 'FIELD'] },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden relative dark:bg-[#020617] bg-slate-50">
            <div className="absolute inset-0 z-0 pointer-events-none dark:opacity-[0.03] opacity-[0.05] bg-grid-black dark:bg-grid-white [mask-image:linear-gradient(to_bottom,white,transparent)]"></div>
            {/* Sidebar */}
            <aside className="w-64 border-r bg-card flex flex-col justify-between z-20 shadow-sm">
                <div>
                    <div className="p-6 flex items-center gap-3 border-b">
                        <Building2 className="text-primary w-8 h-8" />
                        <div>
                            <h1 className="font-bold text-lg text-primary tracking-tight leading-tight">AP TRANSCO</h1>
                            <p className="text-xs text-muted-foreground">Intelligence System</p>
                        </div>
                    </div>
                    <nav className="p-4 flex flex-col gap-1">
                        {navItems.map((item) => {
                            const isVisible = !item.roles || (user?.role && item.roles.includes(user.role));
                            if (!isVisible) return null;
                            const isActive = location.pathname.startsWith(item.path);
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${isActive
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        }`}
                                >
                                    <item.icon className="w-4 h-4" />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
                <div className="p-4 border-t flex flex-col gap-2">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors w-full text-left"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden bg-transparent z-10">
                <header className="h-16 border-b bg-card flex items-center justify-between px-6 shadow-sm z-10">
                    <h2 className="text-lg font-semibold text-foreground capitalize">
                        {location.pathname.split('/')[1] || 'Dashboard'}
                    </h2>
                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <p className="text-sm font-medium text-foreground">{user?.name}</p>
                                <p className="text-xs text-muted-foreground">{user?.department} • {user?.role}</p>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                                {user?.name?.charAt(0)}
                            </div>
                        </div>
                    </div>
                </header>
                <div className="flex-1 overflow-auto p-6 scroll-smooth">
                    <Outlet />
                </div>
                <footer className="h-10 border-t flex flex-col items-center justify-center bg-card text-[10px] text-muted-foreground tracking-widest uppercase shrink-0">
                    <p>AP TRANSCO Power Theft Intelligence System • Government Use Only</p>
                    <p>Unauthorized access is strictly prohibited and logged.</p>
                </footer>
            </main>
            {!hideChat && <ChatbotWidget />}
        </div>
    );
}
