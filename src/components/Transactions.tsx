import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Filter,
  Activity,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  Eraser
} from 'lucide-react';
import { api } from '../api';
import { Transaction } from '../types';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { bn } from 'date-fns/locale/bn';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('All');
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    amount: 0,
    type: 'Income' as 'Income' | 'Expense',
    category: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: ''
  });

  const fetchData = async () => {
    try {
      const transactionsData = await api.get('transactions');
      // Sort by date desc
      const sorted = [...transactionsData].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setTransactions(sorted);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.add('transactions', {
        ...formData,
        date: new Date(formData.date).toISOString()
      });
      setIsModalOpen(false);
      setFormData({
        amount: 0,
        type: 'Income',
        category: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        description: ''
      });
      fetchData();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete('transactions', id);
      fetchData();
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const handleClearMonth = async () => {
    try {
      const start = startOfMonth(new Date(selectedMonth));
      const end = endOfMonth(new Date(selectedMonth));
      
      const toDelete = transactions.filter(t => {
        const date = new Date(t.date);
        return date >= start && date <= end;
      });

      await Promise.all(toDelete.map(t => api.delete('transactions', t.id!)));
      setIsClearModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error clearing month data:', error);
    }
  };

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);

  const filteredTransactions = transactions.filter(t => filterType === 'All' || t.type === filterType);

  if (loading) return <div className="flex items-center justify-center h-64"><Activity className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">{t('transactions_title')}</h1>
          <p className="text-slate-500 mt-1">{t('transactions_subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsClearModalOpen(true)}
            className="flex items-center justify-center px-6 py-3 bg-white text-rose-600 border border-rose-100 rounded-2xl hover:bg-rose-50 transition-all shadow-sm active:scale-95 font-semibold"
          >
            <Eraser className="w-5 h-5 mr-2" />
            {t('clean_data')}
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center px-6 py-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 active:scale-95 font-semibold"
          >
            <Plus className="w-5 h-5 mr-2" />
            {t('new_entry')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-8 rounded-[2rem] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-emerald-100/50 transition-colors" />
          <div className="flex items-center justify-between mb-6 relative z-10">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('total_income')}</span>
            <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 shadow-sm border border-emerald-100/50">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 font-display relative z-10">৳{totalIncome.toLocaleString()}</p>
        </div>

        <div className="glass-card p-8 rounded-[2rem] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-rose-100/50 transition-colors" />
          <div className="flex items-center justify-between mb-6 relative z-10">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('total_expense')}</span>
            <div className="p-3 bg-rose-50 rounded-2xl text-rose-600 shadow-sm border border-rose-100/50">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 font-display relative z-10">৳{totalExpense.toLocaleString()}</p>
        </div>

        <div className="glass-card p-8 rounded-[2rem] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-indigo-100/50 transition-colors" />
          <div className="flex items-center justify-between mb-6 relative z-10">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('net_balance')}</span>
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shadow-sm border border-indigo-100/50">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <p className={cn(
            "text-3xl font-bold font-display relative z-10",
            (totalIncome - totalExpense) >= 0 ? "text-emerald-600" : "text-rose-600"
          )}>
            ৳{(totalIncome - totalExpense).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="glass-card p-5 rounded-3xl flex items-center gap-5">
        <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400">
          <Filter className="w-5 h-5" />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="bg-transparent border-none focus:ring-0 px-0 py-0 text-sm font-bold text-slate-600 cursor-pointer appearance-none min-w-[120px]"
        >
          <option value="All">{t('all_transactions')}</option>
          <option value="Income">{t('income')}</option>
          <option value="Expense">{t('expense')}</option>
        </select>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden border-white/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('date')}</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('description')}</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('category')}</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('type')}</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">{t('amount')}</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTransactions.map((t_item) => (
                <tr key={t_item.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center text-slate-700 text-xs font-bold">
                      <Calendar className="w-4 h-4 mr-2.5 text-slate-400" />
                      {format(new Date(t_item.date), 'MMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm font-bold text-slate-900">{t_item.description || t('no_description')}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100/50 text-slate-500 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-slate-200/50">
                      {t_item.category}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "flex items-center text-[10px] font-bold uppercase tracking-widest",
                      t_item.type === 'Income' ? "text-emerald-600" : "text-rose-600"
                    )}>
                      {t_item.type === 'Income' ? <ArrowUpRight className="w-3.5 h-3.5 mr-1.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1.5" />}
                      {t_item.type === 'Income' ? t('income') : t('expense')}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className={cn(
                      "font-bold font-display text-lg",
                      t_item.type === 'Income' ? "text-emerald-600" : "text-rose-600"
                    )}>
                      {t_item.type === 'Income' ? '+' : '-'} ৳{t_item.amount.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button
                      onClick={() => handleDelete(t_item.id!)}
                      className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white/90 backdrop-blur-xl w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/40"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-display">{t('new_transaction')}</h2>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">{t('transaction_details')}</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)} 
                  className="p-3 hover:bg-rose-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-all"
                >
                  <XCircle className="w-7 h-7" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('type')}</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'Income' })}
                      className={cn(
                        "py-3.5 rounded-2xl text-sm font-bold transition-all border flex items-center justify-center gap-2",
                        formData.type === 'Income' 
                          ? "bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm shadow-emerald-100" 
                          : "bg-white border-slate-200 text-slate-400"
                      )}
                    >
                      <TrendingUp className="w-4 h-4" />
                      {t('income')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'Expense' })}
                      className={cn(
                        "py-3.5 rounded-2xl text-sm font-bold transition-all border flex items-center justify-center gap-2",
                        formData.type === 'Expense' 
                          ? "bg-rose-50 border-rose-200 text-rose-600 shadow-sm shadow-rose-100" 
                          : "bg-white border-slate-200 text-slate-400"
                      )}
                    >
                      <TrendingDown className="w-4 h-4" />
                      {t('expense')}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('amount')} (৳)</label>
                  <input
                    required
                    type="number"
                    placeholder="০.০০"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('category')}</label>
                  <input
                    required
                    type="text"
                    placeholder={t('category_placeholder')}
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('date')}</label>
                  <input
                    required
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('description')} ({t('optional')})</label>
                  <textarea
                    placeholder={t('description_placeholder')}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all h-24 resize-none font-medium"
                  />
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-4 border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all font-bold"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold shadow-xl shadow-emerald-100 active:scale-95"
                  >
                    {t('save')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear Month Modal */}
      <AnimatePresence>
        {isClearModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white/90 backdrop-blur-xl w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/40"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-display">{t('clean_data')}</h2>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">{t('clear_month')}</p>
                </div>
                <button 
                  onClick={() => setIsClearModalOpen(false)} 
                  className="p-3 hover:bg-rose-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-all"
                >
                  <XCircle className="w-7 h-7" />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('select_month')}</label>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold"
                  />
                </div>

                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                  <p className="text-xs font-medium text-rose-600 leading-relaxed">
                    {t('confirm_clear_month')}
                  </p>
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsClearModalOpen(false)}
                    className="flex-1 px-6 py-4 border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all font-bold"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={handleClearMonth}
                    className="flex-1 px-6 py-4 bg-rose-600 text-white rounded-2xl hover:bg-rose-700 transition-all font-bold shadow-xl shadow-rose-100 active:scale-95"
                  >
                    {t('delete')}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
