import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Rooms } from './components/Rooms';
import { Bookings } from './components/Bookings';
import { Guests } from './components/Guests';
import { Transactions } from './components/Transactions';
import { Settings } from './components/Settings';
import { Hotel, LogIn, Activity, Languages } from 'lucide-react';
import { motion } from 'motion/react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';

const LoginScreen = ({ onLogin }: { onLogin: (user: any) => void }) => {
  const [loading, setLoading] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const handleLogin = async () => {
    setLoading(true);
    // Mock login delay
    setTimeout(() => {
      onLogin({ uid: 'mock-user-123', email: 'admin@hotel.com', displayName: 'Admin' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Language Switcher in Login */}
      <div className="absolute top-8 right-8 z-20">
        <button
          onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
          className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl hover:bg-white transition-all shadow-sm font-bold text-slate-600"
        >
          <Languages className="w-4 h-4" />
          {language === 'bn' ? 'English' : 'বাংলা'}
        </button>
      </div>
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/40 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/40 rounded-full blur-[120px]" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-md w-full glass-card p-10 rounded-[2.5rem] text-center relative z-10"
      >
        <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-emerald-200/50 mx-auto mb-8 transform hover:rotate-6 transition-transform duration-300">
          <Hotel className="w-12 h-12" />
        </div>
        
        <h1 className="text-4xl font-bold text-slate-900 mb-3 font-display tracking-tight">{t('smart_hotel')}</h1>
        <p className="text-slate-500 mb-10 font-medium leading-relaxed">{t('login_subtitle')}</p>
        
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-4 bg-emerald-600 text-white py-4 rounded-2xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-100 disabled:opacity-50 active:scale-[0.98] group"
        >
          {loading ? (
            <Activity className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <LogIn className="w-6 h-6 group-hover:scale-110 transition-transform" />
              {t('sign_in')}
            </>
          )}
        </button>
        
        <div className="mt-12 pt-8 border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} SMART HOTEL MANAGER
          </p>
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.1em] mt-2">
            Built by Ayan Saha
          </p>
        </div>
      </motion.div>
    </div>
  );
};

function AppContent() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { t } = useLanguage();

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem('hotel_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('hotel_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('hotel_user');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Activity className="w-10 h-10 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'rooms':
        return <Rooms />;
      case 'bookings':
        return <Bookings />;
      case 'guests':
        return <Guests />;
      case 'transactions':
        return <Transactions />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout} 
      user={user}
    >
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
