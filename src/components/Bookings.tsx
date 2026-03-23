import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Calendar, 
  User, 
  Bed, 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  XCircle,
  MoreVertical,
  Activity,
  ArrowRight,
  Upload,
  Users as UsersIcon,
  IdCard,
  ChevronDown
} from 'lucide-react';
import { api } from '../api';
import { Booking, Room, Guest, GuestMember } from '../types';
import { format, differenceInDays } from 'date-fns';
import { bn } from 'date-fns/locale/bn';
import { motion, AnimatePresence } from 'motion/react';

import { useLanguage } from '../contexts/LanguageContext';

const BookingStatusBadge = ({ status }: { status: Booking['status'] }) => {
  const { t } = useLanguage();
  const styles = {
    'Booked': "bg-blue-50/50 text-blue-600 border-blue-100/50",
    'Checked-in': "bg-emerald-50/50 text-emerald-600 border-emerald-100/50",
    'Checked-out': "bg-slate-50/50 text-slate-600 border-slate-100/50",
    'Cancelled': "bg-rose-50/50 text-rose-600 border-rose-100/50"
  };
  const icons = {
    'Booked': <Calendar className="w-3 h-3 mr-1.5" />,
    'Checked-in': <CheckCircle2 className="w-3 h-3 mr-1.5" />,
    'Checked-out': <ArrowRight className="w-3 h-3 mr-1.5" />,
    'Cancelled': <XCircle className="w-3 h-3 mr-1.5" />
  };
  const labels = {
    'Booked': t('booked'),
    'Checked-in': t('checked_in'),
    'Checked-out': t('checked_out'),
    'Cancelled': t('cancelled')
  };
  return (
    <span className={cn("flex items-center px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border backdrop-blur-sm", styles[status])}>
      {icons[status]}
      {labels[status]}
    </span>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    guestName: '',
    guestPhone: '',
    guestNid: '',
    guestNidPhoto: '',
    roomId: '',
    checkInDate: format(new Date(), 'yyyy-MM-dd'),
    checkOutDate: format(new Date(Date.now() + 86400000), 'yyyy-MM-dd'),
    paidAmount: 0,
    memberCount: 1,
    members: [] as GuestMember[]
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, guestNidPhoto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMemberChange = (index: number, field: keyof GuestMember, value: string) => {
    const newMembers = [...formData.members];
    if (!newMembers[index]) {
      newMembers[index] = { name: '', nidNumber: '' };
    }
    newMembers[index] = { ...newMembers[index], [field]: value };
    setFormData(prev => ({ ...prev, members: newMembers }));
  };

  const handleMemberFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleMemberChange(index, 'nidPhoto', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getMaxOccupancy = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return 4;
    switch (room.type) {
      case 'Single': return 2;
      case 'Double': return 3;
      case 'Suite': return 4;
      default: return 4;
    }
  };

  const fetchData = async () => {
    try {
      const [bookingsData, roomsData, guestsData] = await Promise.all([
        api.get('bookings'),
        api.get('rooms'),
        api.get('guests')
      ]);
      setBookings(bookingsData);
      setRooms(roomsData);
      setGuests(guestsData);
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
      // 1. Find or create guest
      let guestId = '';
      const existingGuest = guests.find(g => g.phone === formData.guestPhone);
      if (existingGuest) {
        guestId = existingGuest.id!;
        // Update NID if provided
        if (formData.guestNid || formData.guestNidPhoto) {
          await api.update('guests', guestId, {
            nidNumber: formData.guestNid || existingGuest.nidNumber || '',
            nidPhoto: formData.guestNidPhoto || existingGuest.nidPhoto || ''
          });
        }
      } else {
        const guestDoc = await api.add('guests', {
          name: formData.guestName,
          phone: formData.guestPhone,
          nidNumber: formData.guestNid,
          nidPhoto: formData.guestNidPhoto
        });
        guestId = guestDoc.id;
      }

      // 2. Calculate total amount
      const room = rooms.find(r => r.id === formData.roomId);
      if (!room) return;
      const days = differenceInDays(new Date(formData.checkOutDate), new Date(formData.checkInDate)) || 1;
      const totalAmount = room.price * days;

      // 3. Create booking
      await api.add('bookings', {
        guestId,
        roomId: formData.roomId,
        checkInDate: formData.checkInDate,
        checkOutDate: formData.checkOutDate,
        status: 'Booked',
        totalAmount,
        paidAmount: formData.paidAmount,
        paymentStatus: formData.paidAmount >= totalAmount ? 'Paid' : formData.paidAmount > 0 ? 'Partial' : 'Unpaid',
        members: formData.members.slice(0, formData.memberCount - 1)
      });

      setIsModalOpen(false);
      setFormData({
        guestName: '',
        guestPhone: '',
        guestNid: '',
        guestNidPhoto: '',
        roomId: '',
        checkInDate: format(new Date(), 'yyyy-MM-dd'),
        checkOutDate: format(new Date(Date.now() + 86400000), 'yyyy-MM-dd'),
        paidAmount: 0,
        memberCount: 1,
        members: []
      });
      fetchData();
    } catch (error) {
      console.error('Error creating booking:', error);
    }
  };

  const handleCheckIn = async (booking: Booking) => {
    try {
      await api.update('bookings', booking.id!, { status: 'Checked-in' });
      await api.update('rooms', booking.roomId, { status: 'Occupied' });
      fetchData();
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleCheckOut = async (booking: Booking) => {
    try {
      await api.update('bookings', booking.id!, { status: 'Checked-out' });
      await api.update('rooms', booking.roomId, { status: 'Available' });
      
      // Add income transaction
      await api.add('transactions', {
        amount: booking.totalAmount,
        type: 'Income',
        category: 'Room Rent',
        date: new Date().toISOString(),
        description: `Booking ID: ${booking.id}`
      });
      fetchData();
    } catch (error) {
      console.error('Error checking out:', error);
    }
  };

  const filteredBookings = bookings.filter(b => {
    const guest = guests.find(g => g.id === b.guestId);
    return guest?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           guest?.phone.includes(searchTerm);
  }).sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime());

  if (loading) return <div className="flex items-center justify-center h-64"><Activity className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight font-display mb-2">{t('booking_checkin')}</h1>
          <p className="text-slate-500 font-medium">{t('booking_subtitle')}</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center px-8 py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 active:scale-95 group"
        >
          <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
          <span className="font-bold uppercase tracking-widest text-xs">{t('new_booking')}</span>
        </button>
      </div>
      </div>

      <div className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-emerald-100/30 transition-colors" />
        <div className="relative z-10">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={t('search_booking_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-16 pr-6 py-4.5 bg-white/50 border border-slate-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="glass-card rounded-[2.5rem] overflow-hidden border-white/40 shadow-2xl shadow-slate-200/50">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('guest')}</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('room')}</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('date')}</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('payment')}</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('status')}</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredBookings.map((booking) => {
                const guest = guests.find(g => g.id === booking.guestId);
                const room = rooms.find(r => r.id === booking.roomId);
                return (
                  <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-emerald-600 group-hover:bg-emerald-50 mr-4 shadow-sm border border-slate-100/50 transition-all duration-300">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">{guest?.name || 'Unknown'}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-medium text-slate-400 tracking-tight font-mono">{guest?.phone}</p>
                            {booking.members && booking.members.length > 0 && (
                              <span className="flex items-center text-[9px] font-bold bg-blue-50/50 text-blue-600 px-1.5 py-0.5 rounded-lg border border-blue-100/50 backdrop-blur-sm">
                                <UsersIcon className="w-2.5 h-2.5 mr-1" />
                                +{booking.members.length}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center text-slate-700">
                        <Bed className="w-4 h-4 mr-3 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                        <span className="font-bold font-display">{t('room')} {room?.number}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1.5">
                        <p className="flex items-center text-xs font-bold text-slate-700 font-mono">
                          <Clock className="w-3.5 h-3.5 mr-2 text-emerald-500" />
                          {format(new Date(booking.checkInDate), 'MMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
                        </p>
                        <p className="flex items-center text-[11px] font-medium text-slate-400 ml-5 font-mono">
                          <ArrowRight className="w-3 h-3 mr-2" />
                          {format(new Date(booking.checkOutDate), 'MMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-900 font-mono tracking-tighter">৳{booking.totalAmount.toLocaleString()}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">{t('paid')}: ৳{booking.paidAmount.toLocaleString()}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-3">
                        {booking.status === 'Booked' && (
                          <button
                            onClick={() => handleCheckIn(booking)}
                            className="px-5 py-2.5 bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95"
                          >
                            {t('check_in')}
                          </button>
                        )}
                        {booking.status === 'Checked-in' && (
                          <button
                            onClick={() => handleCheckOut(booking)}
                            className="px-5 py-2.5 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
                          >
                            {t('check_out')}
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            setSelectedBooking(booking);
                            setIsDetailsModalOpen(true);
                          }}
                          className="p-3 hover:bg-emerald-50 rounded-xl text-emerald-600 transition-all border border-transparent hover:border-emerald-100 shadow-sm hover:shadow-md"
                          title={t('view_details')}
                        >
                          <IdCard className="w-5 h-5" />
                        </button>
                        <button className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 transition-all border border-transparent hover:border-slate-100">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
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
                  <h2 className="text-2xl font-bold text-slate-900 font-display">{t('create_new_booking')}</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">{t('select_guest_room')}</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
                >
                  <XCircle className="w-7 h-7" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-8 max-h-[70vh] overflow-y-auto no-scrollbar">
                <div className="p-8 bg-slate-50/50 rounded-[2.5rem] space-y-6 border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-emerald-500" />
                    {t('main_guest_info')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="label-micro ml-1">{t('guest_name')}</label>
                      <input
                        required
                        type="text"
                        placeholder={t('enter_name')}
                        value={formData.guestName}
                        onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label-micro ml-1">{t('phone_label')}</label>
                      <input
                        required
                        type="tel"
                        placeholder={t('phone_placeholder')}
                        value={formData.guestPhone}
                        onChange={(e) => setFormData({ ...formData, guestPhone: e.target.value })}
                        className="input-field font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="label-micro ml-1">{t('nid_label')}</label>
                      <input
                        type="text"
                        placeholder={t('enter_nid')}
                        value={formData.guestNid}
                        onChange={(e) => setFormData({ ...formData, guestNid: e.target.value })}
                        className="input-field font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label-micro ml-1">{t('nid_photo')} ({t('optional')})</label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          id="nid-photo"
                        />
                        <label
                          htmlFor="nid-photo"
                          className="input-field flex items-center justify-between cursor-pointer hover:bg-white transition-colors"
                        >
                          <span className="text-slate-400 truncate">
                            {formData.guestNidPhoto ? t('photo_selected') : t('upload_photo')}
                          </span>
                          <Upload className="w-4 h-4 text-slate-400" />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="label-micro ml-1">{t('select_room')}</label>
                  <div className="relative">
                    <Bed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select
                      required
                      value={formData.roomId}
                      onChange={(e) => {
                        setFormData({ ...formData, roomId: e.target.value, memberCount: 1, members: [] });
                      }}
                      className="input-field pl-12 appearance-none cursor-pointer"
                    >
                      <option value="">{t('select_room')}</option>
                      {rooms.filter(r => r.status === 'Available').map(room => (
                        <option key={room.id} value={room.id}>{t('room')} {room.number} — {t(room.type.toLowerCase())} (৳{room.price.toLocaleString()})</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {formData.roomId && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="label-micro ml-1">{t('guest_count')}</label>
                      <div className="flex gap-3">
                        {[...Array(getMaxOccupancy(formData.roomId))].map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setFormData({ ...formData, memberCount: i + 1 })}
                            className={cn(
                              "flex-1 py-4 rounded-2xl font-bold transition-all border active:scale-95",
                              formData.memberCount === i + 1
                                ? "bg-emerald-600 text-white border-emerald-600 shadow-xl shadow-emerald-100"
                                : "bg-white text-slate-500 border-slate-200 hover:border-emerald-500 hover:text-emerald-600"
                            )}
                          >
                            {i + 1} {t('persons')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <AnimatePresence>
                      {formData.memberCount > 1 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-6"
                        >
                          {[...Array(formData.memberCount - 1)].map((_, i) => (
                            <div key={i} className="p-8 bg-slate-50/50 rounded-[2.5rem] space-y-6 border border-slate-100 relative group">
                              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <UsersIcon className="w-4 h-4 text-blue-500" />
                                {i + 2} {t('member_info')}
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                  <label className="label-micro ml-1">{t('guest_name')}</label>
                                  <input
                                    required
                                    type="text"
                                    placeholder={t('enter_name')}
                                    value={formData.members[i]?.name || ''}
                                    onChange={(e) => handleMemberChange(i, 'name', e.target.value)}
                                    className="input-field text-sm"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="label-micro ml-1">{t('phone_label')}</label>
                                  <input
                                    type="tel"
                                    placeholder={t('phone_label')}
                                    value={formData.members[i]?.phone || ''}
                                    onChange={(e) => handleMemberChange(i, 'phone', e.target.value)}
                                    className="input-field text-sm font-mono"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="label-micro ml-1">{t('nid_label')}</label>
                                  <input
                                    type="text"
                                    placeholder={t('nid_label')}
                                    value={formData.members[i]?.nidNumber || ''}
                                    onChange={(e) => handleMemberChange(i, 'nidNumber', e.target.value)}
                                    className="input-field text-sm font-mono"
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <label className="label-micro ml-1">{t('nid_photo')} ({t('optional')})</label>
                                <div className="relative">
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleMemberFileChange(i, e)}
                                    className="hidden"
                                    id={`member-nid-photo-${i}`}
                                  />
                                  <label
                                    htmlFor={`member-nid-photo-${i}`}
                                    className="input-field flex items-center justify-between cursor-pointer hover:bg-white transition-colors"
                                  >
                                    <span className="text-slate-400 truncate text-sm">
                                      {formData.members[i]?.nidPhoto ? t('photo_selected') : t('upload_photo')}
                                    </span>
                                    <Upload className="w-4 h-4 text-slate-400" />
                                  </label>
                                </div>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="label-micro ml-1">{t('checkin_date')}</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        required
                        type="date"
                        value={formData.checkInDate}
                        onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                        className="input-field pl-12 font-mono"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="label-micro ml-1">{t('checkout_date')}</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        required
                        type="date"
                        value={formData.checkOutDate}
                        onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })}
                        className="input-field pl-12 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-8 py-4 border border-slate-200 text-slate-600 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-50 transition-all"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 active:scale-95"
                  >
                    {t('confirm_booking')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Details Modal */}
      <AnimatePresence>
        {isDetailsModalOpen && selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailsModalOpen(false)}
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
                  <h2 className="text-2xl font-bold text-slate-900 font-display tracking-tight">{t('booking_details')}</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">{t('guest_details_subtitle')}</p>
                </div>
                <button
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
                >
                  <XCircle className="w-7 h-7" />
                </button>
              </div>
              
              <div className="p-8 space-y-8 max-h-[75vh] overflow-y-auto no-scrollbar">
                {/* Main Guest Info */}
                <section className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <User className="w-5 h-5 text-emerald-500" />
                      {t('main_guest')}
                    </h3>
                    <BookingStatusBadge status={selectedBooking.status} />
                  </div>
                  {(() => {
                    const guest = guests.find(g => g.id === selectedBooking.guestId);
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 p-8 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/50 rounded-full -mr-16 -mt-16 blur-2xl" />
                        <div className="space-y-1.5 relative z-10">
                          <p className="label-micro">{t('guest_name')}</p>
                          <p className="text-lg font-bold text-slate-900">{guest?.name}</p>
                        </div>
                        <div className="space-y-1.5 relative z-10">
                          <p className="label-micro">{t('phone_label')}</p>
                          <p className="text-lg font-bold text-slate-900 font-mono">{guest?.phone}</p>
                        </div>
                        <div className="space-y-1.5 relative z-10">
                          <p className="label-micro">{t('nid_label')}</p>
                          <p className="text-lg font-bold text-slate-900 font-mono">{guest?.nidNumber || t('not_provided')}</p>
                        </div>
                        {guest?.nidPhoto && (
                          <div className="sm:col-span-2 space-y-3 relative z-10">
                            <p className="label-micro">{t('nid_photo')}</p>
                            <div className="relative aspect-video w-full max-w-sm rounded-3xl overflow-hidden border border-slate-200 shadow-lg group cursor-zoom-in">
                              <img 
                                src={guest.nidPhoto} 
                                alt="NID" 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Search className="w-8 h-8 text-white" />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </section>

                {/* Additional Members */}
                {selectedBooking.members && selectedBooking.members.length > 0 && (
                  <section className="space-y-6">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-4">
                      <UsersIcon className="w-5 h-5 text-blue-500" />
                      {t('additional_members')} ({selectedBooking.members.length})
                    </h3>
                    <div className="space-y-6">
                      {selectedBooking.members.map((member, idx) => (
                        <div key={idx} className="p-8 bg-blue-50/30 rounded-[2.5rem] border border-blue-100/30 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100/50 rounded-full -mr-12 -mt-12 blur-2xl" />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative z-10">
                            <div className="space-y-1.5">
                              <p className="label-micro">{t('guest')} {idx + 1} {t('guest_name')}</p>
                              <p className="font-bold text-slate-900">{member.name}</p>
                            </div>
                            <div className="space-y-1.5">
                              <p className="label-micro">{t('phone_label')}</p>
                              <p className="font-bold text-slate-900 font-mono">{member.phone || t('not_provided')}</p>
                            </div>
                            <div className="space-y-1.5">
                              <p className="label-micro">{t('nid_label')}</p>
                              <p className="font-bold text-slate-900 font-mono">{member.nidNumber || t('not_provided')}</p>
                            </div>
                            {member.nidPhoto && (
                              <div className="sm:col-span-3 space-y-3 mt-2">
                                <p className="label-micro">{t('nid_photo')}</p>
                                <div className="relative aspect-video w-full max-w-sm rounded-3xl overflow-hidden border border-slate-200 shadow-lg group cursor-zoom-in">
                                  <img 
                                    src={member.nidPhoto} 
                                    alt={`Member ${idx + 1} NID`} 
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Search className="w-8 h-8 text-white" />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Booking Info */}
                <section className="space-y-6">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-4">
                    <Bed className="w-5 h-5 text-amber-500" />
                    {t('booking_payment_info')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-8 bg-amber-50/30 rounded-[2.5rem] border border-amber-100/30">
                    <div className="space-y-1.5">
                      <p className="label-micro">{t('room_number')}</p>
                      <p className="text-lg font-bold text-slate-900 font-display">{t('room')} {rooms.find(r => r.id === selectedBooking.roomId)?.number}</p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="label-micro">{t('date')}</p>
                      <p className="text-sm font-bold text-slate-900 font-mono">
                        {format(new Date(selectedBooking.checkInDate), 'MMM dd', { locale: t('locale') === 'bn' ? bn : undefined })} - {format(new Date(selectedBooking.checkOutDate), 'MMM dd, yyyy', { locale: t('locale') === 'bn' ? bn : undefined })}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="label-micro text-emerald-600">{t('total_rent')}</p>
                      <p className="text-2xl font-bold text-emerald-600 font-mono tracking-tighter">৳{selectedBooking.totalAmount.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="label-micro text-blue-600">{t('advance_payment')}</p>
                      <p className="text-2xl font-bold text-blue-600 font-mono tracking-tighter">৳{selectedBooking.paidAmount.toLocaleString()}</p>
                    </div>
                    <div className="sm:col-span-2 pt-4 border-t border-amber-100/50">
                      <div className="flex items-center justify-between">
                        <p className="label-micro text-slate-500">{t('due_amount')}</p>
                        <p className="text-xl font-bold text-rose-600 font-mono tracking-tighter">৳{(selectedBooking.totalAmount - selectedBooking.paidAmount).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="pt-4">
                  <button
                    onClick={() => setIsDetailsModalOpen(false)}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
                  >
                    {t('close')}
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
