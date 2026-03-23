import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Hotel, 
  MapPin, 
  Phone, 
  Activity
} from 'lucide-react';
import { api } from '../api';
import { HotelSettings } from '../types';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { useLanguage } from '../contexts/LanguageContext';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Settings = () => {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<HotelSettings>({
    hotelName: '',
    address: '',
    phone: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await api.get('settings');
        if (data && data.length > 0) {
          setSettings(data[0]);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching settings:', error);
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      if (settings.id) {
        await api.update('settings', settings.id, settings);
      } else {
        await api.add('settings', settings);
      }
      setMessage({ type: 'success', text: t('settings_saved_success') });
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: t('settings_save_error') });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Activity className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 font-display">{t('settings')}</h1>
        <p className="text-slate-500 mt-1">{t('settings_subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="glass-card p-10 rounded-[2.5rem] space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-50/50 rounded-full -mr-24 -mt-24 blur-3xl group-hover:bg-emerald-100/50 transition-colors" />
          
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100 relative z-10">
            <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 shadow-sm border border-emerald-100/50">
              <Hotel className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-display">{t('hotel_general_info')}</h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">{t('basic_info_visible_to_guests')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('hotel_name')}</label>
              <div className="relative">
                <Hotel className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="text"
                  value={settings.hotelName}
                  onChange={(e) => setSettings({ ...settings, hotelName: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('phone_number')}</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('address')}</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                <textarea
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all h-32 resize-none font-medium text-slate-700 leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>

        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "p-5 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-sm",
              message.type === 'success' 
                ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                : "bg-rose-50 text-rose-700 border border-rose-100"
            )}
          >
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              message.type === 'success' ? "bg-emerald-500" : "bg-rose-500"
            )} />
            {message.text}
          </motion.div>
        )}

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center px-10 py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 font-bold disabled:opacity-50 active:scale-95 group"
          >
            {saving ? (
              <Activity className="w-5 h-5 animate-spin mr-3" />
            ) : (
              <Save className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
            )}
            {t('save_settings')}
          </button>
        </div>
      </form>
    </div>
  );
};
