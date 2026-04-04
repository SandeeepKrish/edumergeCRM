import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap, LayoutDashboard, Settings, Grid3X3, Users,
  ClipboardList, CheckCircle, LogOut, ChevronRight, Menu, X,
  Building2, BookOpen, UserPlus, Sun, Moon
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'officer', 'management'] },
  { to: '/master', icon: Settings, label: 'Master Setup', roles: ['admin'] },
  { to: '/seat-matrix', icon: Grid3X3, label: 'Seat Matrix', roles: ['admin', 'officer'] },
  { to: '/applicants', icon: Users, label: 'Applicants', roles: ['admin', 'officer'] },
  { to: '/admissions', icon: ClipboardList, label: 'Admissions', roles: ['admin', 'officer', 'management'] },
  { to: '/users', icon: UserPlus, label: 'Users', roles: ['admin'] },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Theme state
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') !== 'light'; // Default to dark unless explicit light
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allowed = navItems.filter(n => n.roles.includes(user?.role));

  const roleBadge = {
    admin: 'bg-violet-500/20 text-violet-300',
    officer: 'bg-cyan-500/20 text-cyan-300',
    management: 'bg-emerald-500/20 text-emerald-300',
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} transition-all duration-300 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col shrink-0`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-slate-200 dark:border-slate-700 gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4 text-slate-800 dark:text-white" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-white font-bold text-sm leading-tight">AdmissionCRM</p>
              <p className="text-slate-400 dark:text-slate-500 text-xs">Management System</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {allowed.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-violet-600/20 text-violet-600 dark:text-violet-300 border border-violet-600/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700">
          {sidebarOpen ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {user?.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 dark:text-white text-xs font-medium truncate">{user?.name}</p>
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium capitalize ${roleBadge[user?.role]}`}>
                  {user?.role}
                </span>
              </div>
              <button onClick={handleLogout} className="text-slate-400 dark:text-slate-500 hover:text-red-400 transition">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={handleLogout} className="flex items-center justify-center w-full text-slate-400 dark:text-slate-500 hover:text-red-400 transition">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 backdrop-blur flex items-center px-4 gap-4 shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition">
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex-1" />
          
          {/* Theme Toggle */}
          <button 
            onClick={() => setIsDark(!isDark)} 
            className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-500" />}
          </button>

          <div className="text-sm text-slate-500 dark:text-slate-400">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-900">
          {children}
        </main>
      </div>
    </div>
  );
}
