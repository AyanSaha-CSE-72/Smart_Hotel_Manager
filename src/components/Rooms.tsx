import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Wrench,
  Save,
  Filter,
  Activity,
  BedDouble,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { api } from '../api';
import { Room, MaintenanceSchedule } from '../types';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  parseISO,
  isWithinInterval
} from 'date-fns';
import { bn } from 'date-fns/locale/bn';
import { useLanguage } from '../contexts/LanguageContext';

const StatusBadge = ({ status }: { status: Room['status'] }) => {
  const { t } = useLanguage();
  const styles = {
    Available: "bg-emerald-50/50 text-emerald-600 border-emerald-100/50",
    Occupied: "bg-blue-50/50 text-blue-600 border-blue-100/50",
    Maintenance: "bg-amber-50/50 text-amber-600 border-amber-100/50"
  };
  const icons = {
    Available: <CheckCircle2 className="w-3 h-3 mr-1.5" />,
    Occupied: <Activity className="w-3 h-3 mr-1.5" />,
    Maintenance: <Wrench className="w-3 h-3 mr-1.5" />
  };
  return (
    <span className={cn("flex items-center px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border backdrop-blur-sm", styles[status])}>
      {icons[status]}
      {status === 'Available' ? t('available') : status === 'Occupied' ? t('booked') : t('maintenance')}
    </span>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

const BANGLADESH_HOLIDAYS: { [key: string]: string } = {
  '01-01': 'New Year\'s Day',
  '02-21': 'Shaheed Day',
  '03-17': 'Sheikh Mujibur Rahman\'s Birthday',
  '03-20': 'Eid-ul-Fitr',
  '03-21': 'Eid-ul-Fitr',
  '03-22': 'Eid-ul-Fitr',
  '03-26': 'Independence Day',
  '04-14': 'Bengali New Year',
  '05-01': 'May Day',
  '05-27': 'Eid-ul-Adha',
  '05-28': 'Eid-ul-Adha',
  '05-29': 'Eid-ul-Adha',
  '12-16': 'Victory Day',
  '12-25': 'Christmas Day',
};

export const Rooms = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [selectedRoomForMaintenance, setSelectedRoomForMaintenance] = useState<Room | null>(null);
  const [maintenanceSchedules, setMaintenanceSchedules] = useState<MaintenanceSchedule[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedSchedule, setSelectedSchedule] = useState<MaintenanceSchedule | null>(null);
  const [editingMaintenanceSchedule, setEditingMaintenanceSchedule] = useState<MaintenanceSchedule | null>(null);
  const [sortBy, setSortBy] = useState<'number' | 'price' | 'status'>('number');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const { t } = useLanguage();

  const [formData, setFormData] = useState<Partial<Room>>({
    number: '',
    type: 'Single',
    price: 0,
    status: 'Available',
    isAC: false
  });

  const [maintenanceFormData, setMaintenanceFormData] = useState<Partial<MaintenanceSchedule>>({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    description: '',
    status: 'Scheduled'
  });

  const fetchData = async () => {
    try {
      const roomsData = await api.get('rooms');
      const maintenanceData = await api.get('maintenance');
      setRooms(roomsData);
      setMaintenanceSchedules(maintenanceData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll for updates every 5 seconds since we don't have real-time sockets yet
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleMaintenanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomForMaintenance && !editingMaintenanceSchedule) return;

    try {
      if (editingMaintenanceSchedule) {
        await api.update('maintenance', editingMaintenanceSchedule.id!, maintenanceFormData);
        setIsMaintenanceModalOpen(false);
        setEditingMaintenanceSchedule(null);
      } else if (selectedRoomForMaintenance) {
        const scheduleData = {
          ...maintenanceFormData,
          roomId: selectedRoomForMaintenance.id,
          roomNumber: selectedRoomForMaintenance.number
        };

        await api.add('maintenance', scheduleData);

        // Update room status to Maintenance
        await api.update('rooms', selectedRoomForMaintenance.id!, {
          status: 'Maintenance'
        });

        setIsMaintenanceModalOpen(false);
        setSelectedRoomForMaintenance(null);
      }

      setMaintenanceFormData({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        description: '',
        status: 'Scheduled'
      });
      fetchData();
    } catch (error) {
      console.error('Error saving maintenance schedule:', error);
    }
  };

  const handleEditMaintenance = (schedule: MaintenanceSchedule) => {
    setEditingMaintenanceSchedule(schedule);
    setMaintenanceFormData({
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      description: schedule.description,
      status: schedule.status
    });
    setIsMaintenanceModalOpen(true);
    setSelectedSchedule(null); // Close detail modal if open
  };

  const handleCompleteMaintenance = async (schedule: MaintenanceSchedule) => {
    try {
      await api.update('maintenance', schedule.id!, {
        status: 'Completed'
      });

      // Check if there are any other active maintenance schedules for this room
      // For simplicity, we'll just set it back to Available
      await api.update('rooms', schedule.roomId, {
        status: 'Available'
      });
      fetchData();
    } catch (error) {
      console.error('Error completing maintenance:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await api.update('rooms', editingRoom.id!, formData);
      } else {
        await api.add('rooms', formData);
      }
      setIsModalOpen(false);
      setEditingRoom(null);
      setFormData({ number: '', type: 'Single', price: 0, status: 'Available', isAC: false });
      fetchData();
    } catch (error) {
      console.error('Error saving room:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete('rooms', id);
      fetchData();
    } catch (error) {
      console.error('Error deleting room:', error);
    }
  };

  const sortedRooms = [...rooms]
    .filter(room => {
      const matchesSearch = room.number.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterStatus === 'All' || room.status === filterStatus;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'number') {
        comparison = a.number.localeCompare(b.number, undefined, { numeric: true });
      } else if (sortBy === 'price') {
        comparison = a.price - b.price;
      } else if (sortBy === 'status') {
        comparison = a.status.localeCompare(b.status);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  if (loading) return <div className="flex items-center justify-center h-64"><Activity className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">{t('rooms')}</h1>
          <p className="text-slate-500 mt-1">{t('rooms_subtitle')}</p>
        </div>
        <button
          onClick={() => {
            setEditingRoom(null);
            setFormData({ number: '', type: 'Single', price: 0, status: 'Available', isAC: false });
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center px-6 py-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 active:scale-95 font-semibold"
        >
          <Plus className="w-5 h-5 mr-2" />
          {t('add_new_room')}
        </button>
      </div>

      <div className="glass-card p-8 rounded-[2.5rem] flex flex-col lg:flex-row gap-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-emerald-100/30 transition-colors" />
        
        <div className="relative flex-1 z-10">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={t('search_room_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-16 pr-6 py-4.5 bg-white/50 border border-slate-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-400"
          />
        </div>
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-1 relative z-10">
          <div className="flex items-center gap-3 text-slate-400 shrink-0">
            <Filter className="w-5 h-5" />
            <span className="label-micro">{t('filter')}:</span>
          </div>
          <div className="flex gap-3">
            {[
              { id: 'All', label: t('all_rooms') },
              { id: 'Available', label: t('available') },
              { id: 'Occupied', label: t('booked') },
              { id: 'Maintenance', label: t('maintenance') }
            ].map((status) => (
              <button
                key={status.id}
                onClick={() => setFilterStatus(status.id)}
                className={cn(
                  "px-6 py-3 rounded-2xl text-[11px] font-bold transition-all whitespace-nowrap border uppercase tracking-widest active:scale-95",
                  filterStatus === status.id
                    ? "bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200"
                    : "bg-white/50 text-slate-500 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-md"
                )}
              >
                {status.label}
              </button>
            ))}
          </div>

          <div className="h-8 w-[1px] bg-slate-200/60 mx-2" />
          
          <div className="flex items-center gap-3 text-slate-400 shrink-0">
            <ArrowUpDown className="w-5 h-5" />
            <span className="label-micro">{t('sort')}:</span>
          </div>
          <div className="flex gap-3">
            {[
              { id: 'number', label: t('room_number') },
              { id: 'price', label: t('price') },
              { id: 'status', label: t('status') }
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  if (sortBy === option.id) {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy(option.id as any);
                    setSortOrder('asc');
                  }
                }}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-[11px] font-bold transition-all whitespace-nowrap border uppercase tracking-widest active:scale-95 flex items-center gap-2",
                  sortBy === option.id
                    ? "bg-slate-800 text-white border-slate-800 shadow-xl shadow-slate-200"
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-600 hover:shadow-md"
                )}
              >
                {option.label}
                {sortBy === option.id && (
                  sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <AnimatePresence mode="popLayout">
          {sortedRooms.map((room) => (
            <motion.div
              layout
              key={room.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card rounded-[2.5rem] overflow-hidden group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 border-white/40 relative"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50/50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-50/50 transition-colors duration-500" />
              
              <div className="p-8 relative z-10">
                <div className="flex justify-between items-start mb-8">
                  <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center group-hover:bg-emerald-50 group-hover:scale-110 transition-all duration-500 shadow-sm border border-slate-100/50">
                    <BedDouble className="w-8 h-8 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                  </div>
                  <div className="flex flex-col items-end gap-2.5">
                    <StatusBadge status={room.status} />
                    <div className="flex gap-2">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-lg border border-slate-100/50 backdrop-blur-sm",
                        room.isAC ? "bg-blue-50/50 text-blue-600" : "bg-slate-50/50 text-slate-400"
                      )}>
                        {room.isAC ? t('ac') : t('non_ac')}
                      </span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50/50 px-2.5 py-1 rounded-lg border border-slate-100/50 backdrop-blur-sm">{t(room.type.toLowerCase())}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h3 className="text-3xl font-black text-slate-900 font-display mb-1.5 tracking-tight">{t('room')} {room.number}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-emerald-600 font-bold text-2xl font-mono tracking-tighter">৳{room.price.toLocaleString()}</span>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">/ {t('night')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-8 border-t border-slate-100/80">
                  <button
                    onClick={() => {
                      setEditingRoom(room);
                      setFormData(room);
                      setIsModalOpen(true);
                    }}
                    className="flex-1 flex items-center justify-center py-4 bg-white text-slate-600 rounded-2xl hover:bg-slate-900 hover:text-white transition-all font-bold text-xs shadow-sm active:scale-95 border border-slate-100"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    {t('edit')}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRoomForMaintenance(room);
                      setIsMaintenanceModalOpen(true);
                    }}
                    className="flex-1 flex items-center justify-center py-4 bg-white text-slate-600 rounded-2xl hover:bg-amber-500 hover:text-white transition-all font-bold text-xs shadow-sm active:scale-95 border border-slate-100"
                  >
                    <Wrench className="w-4 h-4 mr-2" />
                    {t('service')}
                  </button>
                  <button
                    onClick={() => handleDelete(room.id!)}
                    className="p-4 bg-white text-slate-400 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-95 border border-slate-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/50 rounded-full -mr-32 -mt-32 blur-3xl" />
            
            <div className="p-10 border-b border-slate-100 flex items-center justify-between relative z-10">
              <div>
                <h2 className="text-2xl font-black text-slate-900 font-display tracking-tight">
                  {editingRoom ? t('edit_room_info') : t('add_new_room')}
                </h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{t('provide_room_details')}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-3 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-2xl transition-all active:scale-90 border border-transparent hover:border-slate-100"
              >
                <XCircle className="w-7 h-7" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-8 relative z-10">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('room_number')}</label>
                  <input
                    required
                    type="text"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('room_type')}</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800 appearance-none cursor-pointer"
                  >
                    <option value="Single">{t('single')}</option>
                    <option value="Double">{t('double')}</option>
                    <option value="Suite">{t('suite')}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('nightly_rent')} (৳)</label>
                  <input
                    required
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-black text-slate-800 text-xl font-display"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('room_category')}</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isAC: true })}
                      className={cn(
                        "flex-1 py-4 rounded-2xl font-bold transition-all border active:scale-95",
                        formData.isAC
                          ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100"
                          : "bg-white text-slate-500 border-slate-200 hover:border-blue-500 hover:text-blue-600"
                      )}
                    >
                      {t('ac')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isAC: false })}
                      className={cn(
                        "flex-1 py-4 rounded-2xl font-bold transition-all border active:scale-95",
                        !formData.isAC
                          ? "bg-slate-800 text-white border-slate-800 shadow-lg shadow-slate-200"
                          : "bg-white text-slate-500 border-slate-200 hover:border-slate-800 hover:text-slate-800"
                      )}
                    >
                      {t('non_ac')}
                    </button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('current_status')}</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800 appearance-none cursor-pointer"
                >
                  <option value="Available">{t('available')}</option>
                  <option value="Occupied">{t('occupied')}</option>
                  <option value="Maintenance">{t('maintenance')}</option>
                </select>
              </div>
              <div className="pt-6 flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 border border-slate-200 text-slate-500 rounded-2xl hover:bg-slate-50 transition-all font-bold active:scale-95"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 font-black text-lg font-display active:scale-95 flex items-center justify-center gap-3"
                >
                  <Save className="w-6 h-6" />
                  {editingRoom ? t('update_info') : t('save_room')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      {/* Maintenance Modal */}
      {isMaintenanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-50/50 rounded-full -mr-32 -mt-32 blur-3xl" />
            
            <div className="p-10 border-b border-slate-100 flex items-center justify-between relative z-10">
              <div>
                <h2 className="text-2xl font-black text-slate-900 font-display tracking-tight">
                  {editingMaintenanceSchedule ? t('update_maintenance_schedule') : t('maintenance_schedule')}
                </h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                  {t('room_number')}: {editingMaintenanceSchedule ? editingMaintenanceSchedule.roomNumber : selectedRoomForMaintenance?.number}
                </p>
              </div>
              <button 
                onClick={() => {
                  setIsMaintenanceModalOpen(false);
                  setEditingMaintenanceSchedule(null);
                }} 
                className="p-3 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-2xl transition-all active:scale-90 border border-transparent hover:border-slate-100"
              >
                <XCircle className="w-7 h-7" />
              </button>
            </div>
            <form onSubmit={handleMaintenanceSubmit} className="p-10 space-y-8 relative z-10">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('start_date')}</label>
                  <input
                    required
                    type="date"
                    value={maintenanceFormData.startDate}
                    onChange={(e) => setMaintenanceFormData({ ...maintenanceFormData, startDate: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('end_date')}</label>
                  <input
                    required
                    type="date"
                    value={maintenanceFormData.endDate}
                    onChange={(e) => setMaintenanceFormData({ ...maintenanceFormData, endDate: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('maintenance_description')}</label>
                <textarea
                  required
                  value={maintenanceFormData.description}
                  onChange={(e) => setMaintenanceFormData({ ...maintenanceFormData, description: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-medium text-slate-800 h-24 resize-none"
                  placeholder={t('maintenance_description_placeholder')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{t('status')}</label>
                <select
                  value={maintenanceFormData.status}
                  onChange={(e) => setMaintenanceFormData({ ...maintenanceFormData, status: e.target.value as any })}
                  className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all font-bold text-slate-800 appearance-none cursor-pointer"
                >
                  <option value="Scheduled">{t('scheduled')}</option>
                  <option value="In-Progress">{t('in_progress')}</option>
                  <option value="Completed">{t('completed')}</option>
                </select>
              </div>
              <div className="pt-6 flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsMaintenanceModalOpen(false);
                    setEditingMaintenanceSchedule(null);
                  }}
                  className="flex-1 py-4 border border-slate-200 text-slate-500 rounded-2xl hover:bg-slate-50 transition-all font-bold active:scale-95"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-4 bg-amber-500 text-white rounded-2xl hover:bg-amber-600 transition-all shadow-xl shadow-amber-100 font-black text-lg font-display active:scale-95 flex items-center justify-center gap-3"
                >
                  <Wrench className="w-6 h-6" />
                  {editingMaintenanceSchedule ? t('update_schedule') : t('save_schedule')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <div className="mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 font-display">{t('maintenance_schedule')}</h2>
            <p className="text-slate-500 mt-1">{t('maintenance_subtitle')}</p>
          </div>
          <div className="flex items-center bg-white/80 backdrop-blur-sm p-1.5 rounded-2xl border border-slate-200/60 shadow-sm">
            <button
              onClick={() => setViewMode('calendar')}
              className={cn(
                "flex items-center px-5 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider",
                viewMode === 'calendar' ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t('calendar')}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "flex items-center px-5 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider",
                viewMode === 'list' ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              <LayoutList className="w-4 h-4 mr-2" />
              {t('list')}
            </button>
          </div>
        </div>
        
        {viewMode === 'list' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {maintenanceSchedules.filter(s => s.status !== 'Completed').map((schedule) => (
              <div key={schedule.id} className="glass-card p-6 rounded-3xl border-white/40 flex flex-col justify-between group hover:translate-y-[-4px] transition-all duration-300">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-bold text-slate-900 font-display">{t('room')} {schedule.roomNumber}</span>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                      schedule.status === 'In-Progress' ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-amber-50 text-amber-600 border-amber-100"
                    )}>
                      {schedule.status === 'In-Progress' ? t('in_progress') : t('scheduled')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mb-5 line-clamp-2 leading-relaxed">{schedule.description}</p>
                  <div className="flex items-center gap-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {schedule.startDate}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      {schedule.endDate}
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => handleEditMaintenance(schedule)}
                    className="flex-1 py-3 bg-slate-50 text-slate-600 rounded-2xl hover:bg-slate-100 transition-all text-sm font-bold border border-slate-100 active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    {t('edit')}
                  </button>
                  <button
                    onClick={() => handleCompleteMaintenance(schedule)}
                    className="flex-[2] py-3 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-all text-sm font-bold border border-emerald-100 active:scale-95"
                  >
                    {t('completed')}
                  </button>
                </div>
              </div>
            ))}
            {maintenanceSchedules.filter(s => s.status !== 'Completed').length === 0 && (
              <div className="col-span-full py-20 text-center glass-card rounded-3xl border-2 border-dashed border-slate-200/60">
                <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-medium">{t('no_maintenance_schedule')}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="glass-card p-6 rounded-3xl border-white/40 shadow-xl shadow-slate-200/50">
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                  {format(currentMonth, 'MMMM yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
                </h3>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t('locale') === 'bn' ? 'সরকারি ছুটি' : 'Govt. Holidays'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-emerald-600 rounded-full" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t('today')}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-slate-600 transition-all active:scale-90"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentMonth(new Date())}
                  className="px-4 py-1.5 hover:bg-white hover:shadow-sm rounded-xl text-xs font-bold text-slate-600 transition-all uppercase tracking-wider"
                >
                  {t('today')}
                </button>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="p-2 hover:bg-white hover:shadow-sm rounded-xl text-slate-600 transition-all active:scale-90"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-px bg-slate-100 rounded-3xl overflow-hidden border border-slate-100 shadow-inner">
              {t('weekdays') instanceof Array ? (t('weekdays') as unknown as string[]).map(day => (
                <div key={day} className="bg-slate-50/50 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {day}
                </div>
              )) : null}
              {(() => {
                const monthStart = startOfMonth(currentMonth);
                const monthEnd = endOfMonth(monthStart);
                const startDate = startOfWeek(monthStart);
                const endDate = endOfWeek(monthEnd);
                const days = eachDayOfInterval({ start: startDate, end: endDate });

                return days.map((day, idx) => {
                  const daySchedules = maintenanceSchedules.filter(s => {
                    const start = parseISO(s.startDate);
                    const end = parseISO(s.endDate);
                    return isWithinInterval(day, { start, end }) && s.status !== 'Completed';
                  });

                  return (
                    <div
                      key={day.toString()}
                      className={cn(
                        "min-h-[80px] p-2.5 transition-colors relative group",
                        !isSameMonth(day, monthStart) ? "bg-slate-50/30 opacity-40" : "bg-white",
                        isSameDay(day, new Date()) ? "bg-emerald-50/20" : "hover:bg-slate-50/50"
                      )}
                    >
                      <div className="flex justify-between items-start mb-1.5">
                        <span className={cn(
                          "text-[11px] font-bold font-display w-5 h-5 flex items-center justify-center rounded-lg transition-all",
                          isSameDay(day, new Date()) ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "text-slate-400 group-hover:text-slate-600"
                        )}>
                          {format(day, 'd')}
                        </span>
                        {(() => {
                          const holidayKey = format(day, 'MM-dd');
                          if (BANGLADESH_HOLIDAYS[holidayKey]) {
                            return (
                              <div className="flex flex-col items-end">
                                <span className="text-[7px] font-black text-rose-500 uppercase tracking-tighter leading-none text-right">
                                  {BANGLADESH_HOLIDAYS[holidayKey]}
                                </span>
                                <div className="w-1 h-1 bg-rose-500 rounded-full mt-0.5 animate-pulse" />
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </div>
                      <div className="space-y-1">
                        {daySchedules.map((s) => (
                          <div
                            key={s.id}
                            className={cn(
                              "px-1.5 py-0.5 rounded-md text-[8px] font-bold transition-all truncate border shadow-sm",
                              s.status === 'In-Progress'
                                ? "bg-blue-50 text-blue-700 border-blue-100/50"
                                : "bg-amber-50 text-amber-700 border-amber-100/50"
                            )}
                          >
                            {t('room')} {s.roomNumber}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Schedule Detail Modal */}
      {selectedSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">{t('maintenance_details')}</h2>
              <button onClick={() => setSelectedSchedule(null)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{t('room_number')}</p>
                  <p className="text-2xl font-bold text-slate-800">{t('room')} {selectedSchedule.roomNumber}</p>
                </div>
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                  selectedSchedule.status === 'In-Progress' ? "bg-blue-100 text-blue-600" : "bg-amber-100 text-amber-600"
                )}>
                  {selectedSchedule.status === 'In-Progress' ? t('in_progress') : t('scheduled')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{t('start')}</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedSchedule.startDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{t('end')}</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedSchedule.endDate}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800 mb-2">{t('description')}:</p>
                <div className="p-4 bg-slate-50 rounded-xl text-slate-600 text-sm leading-relaxed">
                  {selectedSchedule.description}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleEditMaintenance(selectedSchedule)}
                  className="flex-1 px-4 py-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-all font-bold border border-slate-200 active:scale-95 flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  {t('edit')}
                </button>
                <button
                  onClick={() => {
                    handleCompleteMaintenance(selectedSchedule);
                    setSelectedSchedule(null);
                  }}
                  className="flex-[2] px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-100 active:scale-95"
                >
                  {t('complete')}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
