import React, { useState, useEffect } from 'react';
import { 
  Search, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  MoreVertical, 
  Activity,
  FileText,
  IdCard,
  Image as ImageIcon,
  XCircle,
  Calendar,
  Bed,
  Clock,
  ArrowRight,
  CheckCircle2,
  Users as UsersIcon
} from 'lucide-react';
import { api } from '../api';
import { Guest, Booking, Room } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale/bn';

import { useLanguage } from '../contexts/LanguageContext';

export const Guests = () => {
  const { t } = useLanguage();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<Guest | null>(null);
  const [updating, setUpdating] = useState(false);
  const [viewMode, setViewMode] = useState<'database' | 'daily'>('database');

  const fetchData = async () => {
    try {
      const [guestsData, bookingsData, roomsData] = await Promise.all([
        api.get('guests'),
        api.get('bookings'),
        api.get('rooms')
      ]);
      setGuests(guestsData);
      setBookings(bookingsData);
      setRooms(roomsData);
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

  const filteredGuests = guests.filter(guest => 
    guest.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    guest.phone.includes(searchTerm) ||
    guest.nidNumber?.includes(searchTerm)
  );

  // Find members that match the search term
  const matchedMembers = bookings.flatMap(booking => 
    (booking.members || [])
      .filter(member => 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        member.phone?.includes(searchTerm) ||
        member.nidNumber?.includes(searchTerm)
      )
      .map(member => ({
        ...member,
        bookingId: booking.id,
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        primaryGuest: guests.find(g => g.id === booking.guestId),
        room: rooms.find(r => r.id === booking.roomId)
      }))
  );

  // Get all guests present today (Daily Log)
  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyGuests = bookings
    .filter(b => b.status === 'Checked-in' || (b.checkInDate <= today && b.checkOutDate >= today && b.status !== 'Cancelled'))
    .flatMap(booking => {
      const primary = guests.find(g => g.id === booking.guestId);
      const room = rooms.find(r => r.id === booking.roomId);
      const members = (booking.members || []).map(m => ({ 
        ...m, 
        isPrimary: false, 
        room, 
        bookingId: booking.id,
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate
      }));
      
      return [
        ...(primary ? [{ 
          ...primary, 
          isPrimary: true, 
          room, 
          bookingId: booking.id,
          checkInDate: booking.checkInDate,
          checkOutDate: booking.checkOutDate
        }] : []),
        ...members
      ];
    });

  const handleEditClick = (guest: Guest) => {
    setEditFormData({ ...guest });
    setIsEditModalOpen(true);
  };

  const handleUpdateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData || !editFormData.id) return;

    setUpdating(true);
    try {
      await api.update('guests', editFormData.id, editFormData);
      await fetchData();
      setIsEditModalOpen(false);
    } catch (error) {
      console.error('Error updating guest:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditFormData(prev => prev ? { ...prev, nidPhoto: reader.result as string } : null);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Activity className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">{t('guest_management')}</h1>
          <p className="text-slate-500 mt-1">{t('guest_management_subtitle')}</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-2xl">
          <button
            onClick={() => setViewMode('database')}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${viewMode === 'database' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t('guest_database')}
          </button>
          <button
            onClick={() => setViewMode('daily')}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${viewMode === 'daily' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t('daily_guest_log')}
          </button>
        </div>
      </div>

      <div className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-emerald-100/30 transition-colors" />
        <div className="relative z-10">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={t('search_guest_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-16 pr-6 py-4.5 bg-white/50 border border-slate-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-400"
          />
        </div>
      </div>

      {viewMode === 'database' ? (
        <div className="space-y-8">
          {/* Primary Guests Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredGuests.map((guest) => (
                <motion.div
                  layout
                  key={guest.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="glass-card p-8 rounded-[2rem] hover:shadow-xl hover:shadow-emerald-100/20 transition-all group relative overflow-hidden"
                >
                  {/* Decorative background accent */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-100/50 transition-colors" />
                  
                  <div className="flex items-start justify-between mb-8 relative z-10">
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100/50 group-hover:scale-110 transition-transform duration-300">
                      <User className="w-7 h-7" />
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEditClick(guest)}
                        className="p-2.5 hover:bg-emerald-50 rounded-xl text-emerald-600 transition-all"
                        title={t('edit_profile')}
                      >
                        <FileText className="w-5 h-5" />
                      </button>
                      <button className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-400 transition-all">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-slate-900 font-display">{guest.name}</h3>
                      {(() => {
                        const lastBooking = bookings
                          .filter(b => b.guestId === guest.id)
                          .sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime())[0];
                        
                        if (lastBooking) {
                          const isActive = lastBooking.status === 'Checked-in';
                          return (
                            <div className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase tracking-tight ${isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>
                              {isActive ? t('currently_staying') : t('last_visit') + ': ' + format(new Date(lastBooking.checkInDate), 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined })}
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center text-sm font-medium text-slate-600">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center mr-3 text-slate-400 group-hover:text-emerald-500 transition-colors">
                          <Phone className="w-4 h-4" />
                        </div>
                        {guest.phone}
                      </div>
                      {guest.email && (
                        <div className="flex items-center text-sm font-medium text-slate-600">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center mr-3 text-slate-400 group-hover:text-emerald-500 transition-colors">
                            <Mail className="w-4 h-4" />
                          </div>
                          {guest.email}
                        </div>
                      )}
                      {guest.nidNumber && (
                        <div className="flex items-center text-sm font-medium text-slate-600">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center mr-3 text-slate-400 group-hover:text-emerald-500 transition-colors">
                            <IdCard className="w-4 h-4" />
                          </div>
                          {t('nid')}: {guest.nidNumber}
                        </div>
                      )}
                      {guest.address && (
                        <div className="flex items-start text-sm font-medium text-slate-600">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center mr-3 text-slate-400 group-hover:text-emerald-500 transition-colors mt-0.5 shrink-0">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <span className="flex-1 leading-relaxed">{guest.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                      <button 
                        onClick={() => {
                          setSelectedGuest(guest);
                          setIsHistoryModalOpen(true);
                        }}
                        className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest hover:text-emerald-700 transition-colors"
                      >
                        {t('view_history')}
                      </button>
                      <div className="flex -space-x-2">
                        {bookings.filter(b => b.guestId === guest.id).slice(0, 3).map((b, i) => (
                          <div key={b.id} className="w-6 h-6 rounded-full border-2 border-white bg-emerald-50 flex items-center justify-center text-[8px] font-bold text-emerald-600" title={`Room ${rooms.find(r => r.id === b.roomId)?.number}`}>
                            {rooms.find(r => r.id === b.roomId)?.number}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Matched Members Results (if searching) */}
          {searchTerm && matchedMembers.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 px-2">
                <UsersIcon className="w-5 h-5 text-blue-500" />
                {t('member_search_results')} ({matchedMembers.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {matchedMembers.map((member, idx) => (
                  <motion.div
                    key={`member-${idx}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-6 rounded-3xl border-blue-100/30 bg-blue-50/10"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{member.name}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{t('additional_member')}</p>
                      </div>
                    </div>
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-xs font-medium text-slate-600">
                        <Phone className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        {t('phone')}: {member.phone || t('not_provided')}
                      </div>
                      <div className="flex items-center text-xs font-medium text-slate-600">
                        <IdCard className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        {t('nid')}: {member.nidNumber || t('not_provided')}
                      </div>
                      <div className="flex items-center text-xs font-medium text-slate-600">
                        <Bed className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        {t('room')}: {member.room?.number}
                      </div>
                      <div className="flex items-center text-xs font-medium text-slate-600">
                        <User className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        {t('primary_guest')}: {member.primaryGuest?.name}
                      </div>
                      <div className="flex items-center gap-4 pt-2">
                        <div className="flex items-center text-[10px] font-bold text-emerald-600">
                          <Clock className="w-3 h-3 mr-1" />
                          {format(new Date(member.checkInDate), 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined })}
                        </div>
                        <ArrowRight className="w-3 h-3 text-slate-300" />
                        <div className="flex items-center text-[10px] font-bold text-rose-600">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(new Date(member.checkOutDate), 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined })}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        if (member.primaryGuest) {
                          setSelectedGuest(member.primaryGuest);
                          setIsHistoryModalOpen(true);
                        }
                      }}
                      className="w-full py-2.5 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all"
                    >
                      {t('view_booking_history')}
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Daily Guest Log View */
        <div className="glass-card rounded-[2.5rem] overflow-hidden border-white/40">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-display">{t('todays_guest_list')}</h2>
              <p className="text-xs font-medium text-slate-400 mt-1">{t('date')}: {format(new Date(), 'MMMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}</p>
            </div>
            <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100/50">
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{t('total_guests')}</p>
              <p className="text-xl font-bold text-emerald-700">{dailyGuests.length}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('guest_name')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('type')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('phone_number')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('room_number')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('checkin')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('checkout')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('nid_number')}</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {dailyGuests
                  .filter(g => 
                    g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                    g.nidNumber?.includes(searchTerm) ||
                    g.phone?.includes(searchTerm)
                  )
                  .map((guest, idx) => (
                    <tr key={`${guest.bookingId}-${idx}`} className="hover:bg-slate-50/30 transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center mr-3 shadow-sm border ${guest.isPrimary ? 'bg-emerald-50 text-emerald-600 border-emerald-100/50' : 'bg-blue-50 text-blue-600 border-blue-100/50'}`}>
                            <User className="w-4 h-4" />
                          </div>
                          <p className="font-bold text-slate-900">{guest.name}</p>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border ${guest.isPrimary ? 'bg-emerald-50 text-emerald-600 border-emerald-100/50' : 'bg-blue-50 text-blue-600 border-blue-100/50'}`}>
                          {guest.isPrimary ? t('primary_guest') : t('member')}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <p className="text-xs font-medium text-slate-600">{guest.phone || t('not_provided')}</p>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center text-slate-700">
                          <Bed className="w-4 h-4 mr-2 text-slate-400" />
                          <span className="font-bold font-display">{t('room')} {guest.room?.number}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center text-xs font-bold text-emerald-600">
                          <Clock className="w-3.5 h-3.5 mr-2" />
                          {format(new Date(guest.checkInDate), 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined })}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center text-xs font-bold text-rose-600">
                          <ArrowRight className="w-3.5 h-3.5 mr-2" />
                          {format(new Date(guest.checkOutDate), 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined })}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <p className="text-xs font-medium text-slate-500">{guest.nidNumber || t('not_provided')}</p>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button 
                          onClick={() => {
                            const booking = bookings.find(b => b.id === guest.bookingId);
                            if (booking) {
                              const primary = guests.find(g => g.id === booking.guestId);
                              if (primary) {
                                setSelectedGuest(primary);
                                setIsHistoryModalOpen(true);
                              }
                            }
                          }}
                          className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-emerald-600 transition-all"
                        >
                          <FileText className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {dailyGuests.length === 0 && (
              <div className="p-20 text-center">
                <UsersIcon className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-medium">{t('no_guests_today')}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* History Modal */}
      <AnimatePresence>
        {isHistoryModalOpen && selectedGuest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl glass-card rounded-[2.5rem] shadow-2xl overflow-hidden border-white/40"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-display tracking-tight">{t('booking_history')}</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">{selectedGuest.name}{t('all_booking_info_of')}</p>
                </div>
                <button 
                  onClick={() => setIsHistoryModalOpen(false)} 
                  className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
                >
                  <XCircle className="w-7 h-7" />
                </button>
              </div>
              
              <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
                {bookings.filter(b => b.guestId === selectedGuest.id).length > 0 ? (
                  <div className="space-y-6">
                    {bookings
                      .filter(b => b.guestId === selectedGuest.id)
                      .sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime())
                      .map((booking) => {
                        const room = rooms.find(r => r.id === booking.roomId);
                        return (
                          <div key={booking.id} className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm border border-slate-100">
                                  <Bed className="w-6 h-6" />
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900">{t('room')} {room?.number}</p>
                                  <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {format(new Date(booking.checkInDate), 'MMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
                                    </span>
                                    <ArrowRight className="w-3 h-3" />
                                    <span>{format(new Date(booking.checkOutDate), 'MMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center justify-between sm:justify-end gap-6">
                                <div className="text-right">
                                  <p className="text-sm font-bold text-slate-900">৳{booking.totalAmount.toLocaleString()}</p>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                                    {booking.status === 'Booked' ? t('booked') : booking.status === 'Checked-in' ? t('checked_in') : booking.status === 'Checked-out' ? t('checked_out') : t('cancelled')}
                                  </p>
                                </div>
                                <div className={`w-2.5 h-2.5 rounded-full ${
                                  booking.status === 'Booked' ? 'bg-blue-400' : 
                                  booking.status === 'Checked-in' ? 'bg-emerald-400' : 
                                  booking.status === 'Checked-out' ? 'bg-slate-400' : 'bg-rose-400'
                                }`} />
                              </div>
                            </div>
                            
                            {/* Members in this booking */}
                            {booking.members && booking.members.length > 0 && (
                              <div className="pt-4 border-t border-slate-100">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{t('accompanying_members')}:</p>
                                <div className="flex flex-wrap gap-2">
                                  {booking.members.map((m, i) => (
                                    <div key={i} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-100">
                                      <div className="w-5 h-5 bg-blue-50 rounded-md flex items-center justify-center text-blue-600">
                                        <User className="w-3 h-3" />
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="text-xs font-bold text-slate-700">{m.name}</span>
                                        {m.phone && <span className="text-[9px] text-slate-400">{t('phone')}: {m.phone}</span>}
                                      </div>
                                      {m.nidNumber && <span className="text-[9px] font-medium text-slate-400 border-l border-slate-100 pl-2">{t('nid')}: {m.nidNumber}</span>}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <Calendar className="w-8 h-8" />
                    </div>
                    <p className="text-slate-500 font-medium">{t('no_booking_history_found')}</p>
                  </div>
                )}
              </div>
              
              <div className="p-8 bg-slate-50/50 border-t border-slate-100">
                <button
                  onClick={() => setIsHistoryModalOpen(false)}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all font-bold shadow-xl active:scale-95"
                >
                  {t('close')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Guest Modal */}
      <AnimatePresence>
        {isEditModalOpen && editFormData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card rounded-[2.5rem] shadow-2xl overflow-hidden border-white/40"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-display tracking-tight">{t('profile_edit')}</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">{t('update_guest_info')}</p>
                </div>
                <button 
                  onClick={() => setIsEditModalOpen(false)} 
                  className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
                >
                  <XCircle className="w-7 h-7" />
                </button>
              </div>
              
              <form onSubmit={handleUpdateGuest} className="p-8 space-y-8 max-h-[70vh] overflow-y-auto no-scrollbar">
                <div className="space-y-2">
                  <label className="label-micro ml-1">{t('guest_name')}</label>
                  <input
                    required
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="label-micro ml-1">{t('phone_number')}</label>
                    <input
                      required
                      type="tel"
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      className="input-field font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label-micro ml-1">{t('email_optional')}</label>
                    <input
                      type="email"
                      value={editFormData.email || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="label-micro ml-1">{t('address')}</label>
                  <textarea
                    value={editFormData.address || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                    rows={2}
                    className="input-field resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="label-micro ml-1">{t('nid_number')}</label>
                  <input
                    type="text"
                    value={editFormData.nidNumber || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, nidNumber: e.target.value })}
                    className="input-field font-mono"
                  />
                </div>

                <div className="space-y-3">
                  <label className="label-micro ml-1">{t('nid_photo')}</label>
                  <div className="flex flex-col gap-4">
                    {editFormData.nidPhoto && (
                      <div className="relative aspect-video w-full rounded-3xl overflow-hidden border border-slate-200 shadow-lg">
                        <img 
                          src={editFormData.nidPhoto} 
                          alt="NID Preview" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <label className="flex items-center justify-center gap-3 w-full px-5 py-4 bg-emerald-50 text-emerald-600 border-2 border-dashed border-emerald-200 rounded-2xl cursor-pointer hover:bg-emerald-100 transition-all font-bold group">
                      <ImageIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      <span className="uppercase tracking-widest text-[10px]">
                        {editFormData.nidPhoto ? t('change_photo') : t('upload_nid_photo')}
                      </span>
                      <input type="file" accept="image/*" onChange={handleEditFileChange} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 px-8 py-4 border border-slate-200 text-slate-600 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-50 transition-all"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="flex-1 px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 active:scale-95 disabled:opacity-50"
                  >
                    {updating ? t('updating') + '...' : t('save')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
