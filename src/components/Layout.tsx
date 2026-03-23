import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BedDouble, 
  CalendarCheck, 
  Users, 
  Wallet, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Hotel,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useLanguage } from '../contexts/LanguageContext';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NavItemProps {
  icon: any;
  label: string;
  active: boolean;
  onClick: () => void;
  collapsed?: boolean;
  [key: string]: any;
}

const NavItem = ({ icon: Icon, label, active, onClick, collapsed }: NavItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full px-5 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden",
      active 
        ? "bg-emerald-600 text-white shadow-xl shadow-emerald-200/50" 
        : "text-slate-500 hover:bg-slate-100/80 hover:text-emerald-600"
    )}
  >
    {active && (
      <motion.div 
        layoutId="activeNav"
        className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-emerald-500"
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
      />
    )}
    <Icon className={cn("w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110", active ? "text-white" : "text-slate-400 group-hover:text-emerald-600")} />
    {!collapsed && <span className="ml-4 font-bold relative z-10 tracking-tight">{label}</span>}
    {collapsed && (
      <div className="absolute left-full ml-4 px-3 py-2 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-x-[-10px] group-hover:translate-x-0 whitespace-nowrap z-50 shadow-xl">
        {label}
      </div>
    )}
  </button>
);

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  user: any;
}

export const Layout = ({ children, activeTab, setActiveTab, onLogout, user }: LayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'rooms', label: t('rooms'), icon: BedDouble },
    { id: 'bookings', label: t('bookings'), icon: CalendarCheck },
    { id: 'guests', label: t('guests'), icon: Users },
    { id: 'transactions', label: t('transactions'), icon: Wallet },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden relative">
      <div className="atmospheric-bg" />
      
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 300 : 100 }}
        className={cn(
          "fixed lg:relative z-40 h-screen bg-white/70 backdrop-blur-2xl border-r border-slate-200/60 transition-all duration-500",
          !isSidebarOpen && !isMobile ? "w-[100px]" : "w-[300px]",
          isMobile && !isSidebarOpen && "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center mb-12 px-2">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-emerald-200/50 transform hover:rotate-12 transition-transform duration-300">
              <Hotel className="w-7 h-7" />
            </div>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="ml-5 overflow-hidden"
              >
                <h1 className="text-2xl font-black text-slate-900 leading-none font-display tracking-tight">{t('smart_hotel')}</h1>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">{t('management_system')}</p>
              </motion.div>
            )}
          </div>

          <nav className="flex-1 space-y-3">
            {navItems.map((item) => (
              <NavItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                active={activeTab === item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (isMobile) setIsSidebarOpen(false);
                }}
                collapsed={!isSidebarOpen}
              />
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <button
              onClick={onLogout}
              className="flex items-center w-full px-5 py-4 text-slate-500 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all duration-300 group relative overflow-hidden"
            >
              <LogOut className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform" />
              {isSidebarOpen && <span className="ml-4 font-bold relative z-10 tracking-tight">{t('logout')}</span>}
              {!isSidebarOpen && (
                <div className="absolute left-full ml-4 px-3 py-2 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-x-[-10px] group-hover:translate-x-0 whitespace-nowrap z-50 shadow-xl">
                  {t('logout')}
                </div>
              )}
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-24 bg-white/40 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-8 lg:px-12 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-3 hover:bg-white/80 hover:shadow-sm rounded-2xl text-slate-600 transition-all active:scale-90 border border-transparent hover:border-slate-100"
            >
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="h-10 w-[1px] bg-slate-200 hidden sm:block mx-2" />
            <div className="hidden sm:block">
              <h2 className="text-xl font-bold text-slate-900 font-display tracking-tight">
                {navItems.find(item => item.id === activeTab)?.label}
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{t('management_panel')}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
              className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl hover:bg-white transition-all shadow-sm font-bold text-slate-600 text-xs"
            >
              <Languages className="w-4 h-4" />
              {language === 'bn' ? 'English' : 'বাংলা'}
            </button>

            <div className="text-right hidden sm:block">
              <p className="text-sm font-black text-slate-900 leading-none mb-1.5">{user?.displayName || 'Admin'}</p>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{user?.email?.split('@')[0]}</p>
            </div>
            <div className="w-14 h-14 bg-white p-1 rounded-[1.25rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden ring-4 ring-slate-50/50 group cursor-pointer">
              <img 
                src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`} 
                alt="Avatar" 
                className="w-full h-full object-cover rounded-[14px] group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>

          <footer className="mt-12 pt-8 border-t border-slate-200/60 text-center pb-8">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
              © {new Date().getFullYear()} SMART HOTEL MANAGER
            </p>
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.1em] mt-2">
              Built by Ayan Saha
            </p>
          </footer>
        </main>
      </div>

      {/* Mobile Overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};
