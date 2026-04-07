import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, LayoutDashboard, List } from 'lucide-react';

const Layout = ({ children }) => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-6">
                <div className="flex items-center space-x-2 mb-10">
                    <div className="w-8 h-8 bg-primary-600 rounded-lg"></div>
                    <span className="text-xl font-bold text-slate-900">FinTrack</span>
                </div>

                <nav className="space-y-2 flex-grow">
                    <Link
                        to="/"
                        className="flex items-center space-x-3 px-4 py-3 text-slate-600 hover:bg-primary-50 hover:text-primary-600 rounded-xl transition-all"
                    >
                        <LayoutDashboard size={20} />
                        <span className="font-medium">Dashboard</span>
                    </Link>
                    <Link
                        to="/transactions"
                        className="flex items-center space-x-3 px-4 py-3 text-slate-600 hover:bg-primary-50 hover:text-primary-600 rounded-xl transition-all"
                    >
                        <List size={20} />
                        <span className="font-medium">Transações</span>
                    </Link>
                </nav>

                <div className="mt-auto pt-10">
                    <div className="bg-slate-50 p-4 rounded-xl mb-4">
                        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Usuário</p>
                        <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Sair</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 md:p-10 overflow-y-auto">
                <div className="max-w-6xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
