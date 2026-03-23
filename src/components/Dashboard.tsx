import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  BedDouble, 
  CalendarCheck, 
  TrendingUp, 
  TrendingDown,
  Activity,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { api } from '../api';
import { Room, Booking, Transaction } from '../types';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { bn } from 'date-fns/locale/bn';
import { useLanguage } from '../contexts/LanguageContext';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }: any) => (
  <div className="glass-card p-8 rounded-[2.5rem] group hover:translate-y-[-4px] transition-all duration-500 relative overflow-hidden">
    <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 blur-3xl opacity-20 transition-opacity group-hover:opacity-30", color)} />
    
    <div className="flex items-center justify-between mb-6 relative z-10">
      <div className={cn("p-4 rounded-2xl shadow-xl shadow-slate-200/50 transform group-hover:scale-110 transition-transform duration-500", color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center text-[10px] font-bold px-3 py-1.5 rounded-xl uppercase tracking-widest border shadow-sm",
          trend === 'up' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"
        )}>
          {trend === 'up' ? <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1" />}
          {trendValue}%
        </div>
      )}
    </div>
    <div className="relative z-10">
      <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 ml-1">{title}</h3>
      <p className="text-4xl font-bold text-slate-900 font-mono tracking-tighter">{value}</p>
    </div>
  </div>
);

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export const Dashboard = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  const fetchData = async () => {
    try {
      const [roomsData, bookingsData, transactionsData] = await Promise.all([
        api.get('rooms'),
        api.get('bookings'),
        api.get('transactions')
      ]);
      setRooms(roomsData);
      setBookings(bookingsData);
      setTransactions(transactionsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const availableRooms = rooms.filter(r => r.status === 'Available').length;
  const occupiedRooms = rooms.filter(r => r.status === 'Occupied').length;
  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);

  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined });
    const dayIncome = transactions
      .filter(t => t.type === 'Income' && format(new Date(t.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'))
      .reduce((acc, t) => acc + t.amount, 0);
    const dayExpense = transactions
      .filter(t => t.type === 'Expense' && format(new Date(t.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'))
      .reduce((acc, t) => acc + t.amount, 0);
    return { name: dateStr, income: dayIncome, expense: dayExpense };
  });

  if (loading) return <div className="flex items-center justify-center h-64"><Activity className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">{t('dashboard')}</h1>
          <p className="text-slate-500 mt-1">{t('dashboard_subtitle')}</p>
        </div>
        <div className="bg-white/80 backdrop-blur-sm px-5 py-2.5 rounded-2xl shadow-sm border border-slate-200/60 text-sm font-semibold text-slate-700 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          {format(new Date(), 'EEEE, MMMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t('total_rooms')} 
          value={rooms.length} 
          icon={BedDouble} 
          color="bg-blue-600"
        />
        <StatCard 
          title={t('free_rooms')} 
          value={availableRooms} 
          icon={Activity} 
          trend="up" 
          trendValue={Math.round((availableRooms / rooms.length) * 100) || 0}
          color="bg-emerald-600"
        />
        <StatCard 
          title={t('total_income')} 
          value={`৳${totalIncome.toLocaleString()}`} 
          icon={TrendingUp} 
          color="bg-indigo-600"
        />
        <StatCard 
          title={t('total_expense')} 
          value={`৳${totalExpense.toLocaleString()}`} 
          icon={TrendingDown} 
          color="bg-rose-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-10 rounded-[2.5rem] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-emerald-100/30 transition-colors" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 relative z-10">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 font-display">{t('weekly_report')}</h3>
              <p className="text-xs font-medium text-slate-400 mt-1">{t('weekly_report_subtitle')}</p>
            </div>
            <div className="flex items-center gap-6 bg-slate-50/50 p-2 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2 px-3 py-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('income')}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-200" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('expense')}</span>
              </div>
            </div>
          </div>
          <div className="h-[340px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity={1} />
                    <stop offset="100%" stopColor="#e11d48" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }} 
                  dy={15}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '24px', 
                    border: '1px solid #f1f5f9', 
                    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)',
                    padding: '16px 20px',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(8px)'
                  }}
                  itemStyle={{ fontWeight: 700, fontSize: '12px' }}
                  labelStyle={{ fontWeight: 800, color: '#1e293b', marginBottom: '8px', fontSize: '13px' }}
                  cursor={{ fill: '#f8fafc', radius: 12 }}
                />
                <Bar dataKey="income" fill="url(#incomeGradient)" radius={[8, 8, 0, 0]} barSize={28} />
                <Bar dataKey="expense" fill="url(#expenseGradient)" radius={[8, 8, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-10 rounded-[2.5rem] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-50/30 rounded-full -mr-24 -mt-24 blur-3xl group-hover:bg-blue-100/30 transition-colors" />
          
          <div className="mb-10 relative z-10">
            <h3 className="text-2xl font-bold text-slate-900 font-display">{t('room_status')}</h3>
            <p className="text-xs font-medium text-slate-400 mt-1">{t('room_status_subtitle')}</p>
          </div>

          <div className="space-y-8 relative z-10">
            <div className="flex items-center justify-between group/item">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mr-5 group-hover/item:scale-110 transition-transform shadow-sm border border-emerald-100/50">
                  <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" />
                </div>
                <div>
                  <span className="text-slate-800 font-bold block">{t('free_rooms')}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('available')}</span>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-900">{availableRooms}</span>
            </div>
            <div className="flex items-center justify-between group/item">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mr-5 group-hover/item:scale-110 transition-transform shadow-sm border border-blue-100/50">
                  <div className="w-3.5 h-3.5 rounded-full bg-blue-500 shadow-sm shadow-blue-200" />
                </div>
                <div>
                  <span className="text-slate-800 font-bold block">{t('booked_rooms')}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('occupied')}</span>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-900">{occupiedRooms}</span>
            </div>
            <div className="flex items-center justify-between group/item">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mr-5 group-hover/item:scale-110 transition-transform shadow-sm border border-amber-100/50">
                  <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shadow-sm shadow-amber-200" />
                </div>
                <div>
                  <span className="text-slate-800 font-bold block">{t('maintenance')}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('maintenance')}</span>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-900">{rooms.filter(r => r.status === 'Maintenance').length}</span>
            </div>
            
            <div className="pt-10 border-t border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('occupancy_rate')}</span>
                <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100 shadow-sm">{Math.round((occupiedRooms / rooms.length) * 100) || 0}%</span>
              </div>
              <div className="w-full bg-slate-100 h-4 rounded-2xl overflow-hidden p-1 shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(occupiedRooms / rooms.length) * 100 || 0}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 h-full rounded-xl shadow-sm relative"
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
