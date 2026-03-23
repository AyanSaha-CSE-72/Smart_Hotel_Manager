import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'bn' | 'en';

interface Translations {
  [key: string]: {
    bn: string | string[];
    en: string | string[];
  };
}

export const translations: Translations = {
  // Navigation
  dashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  rooms: { bn: 'রুম ম্যানেজমেন্ট', en: 'Room Management' },
  bookings: { bn: 'বুকিং ও চেক-ইন', en: 'Bookings & Check-in' },
  guests: { bn: 'গেস্ট ম্যানেজমেন্ট', en: 'Guest Management' },
  transactions: { bn: 'আয়-ব্যয়', en: 'Income-Expense' },
  settings: { bn: 'সেটিংস', en: 'Settings' },
  logout: { bn: 'লগআউট', en: 'Logout' },
  management_panel: { bn: 'ম্যানেজমেন্ট প্যানেল', en: 'Management Panel' },
  smart_hotel: { bn: 'স্মার্ট হোটেল', en: 'Smart Hotel' },
  management_system: { bn: 'ম্যানেজমেন্ট সিস্টেম', en: 'Management System' },
  login_subtitle: { bn: 'আপনার হোটেলের পূর্ণাঙ্গ ডিজিটাল সমাধান। দ্রুত, সহজ এবং নিরাপদ।', en: 'Complete digital solution for your hotel. Fast, easy and secure.' },
  sign_in: { bn: 'সিস্টেমে প্রবেশ করুন', en: 'Sign In to System' },

  // Dashboard
  welcome_msg: { bn: 'স্বাগতম, আপনার হোটেলের বর্তমান অবস্থা এখানে দেখুন।', en: 'Welcome, view your hotel status here.' },
  dashboard_subtitle: { bn: 'আপনার হোটেলের বর্তমান অবস্থা এখানে দেখুন।', en: 'View your hotel status here.' },
  total_rooms: { bn: 'মোট রুম', en: 'Total Rooms' },
  free_rooms: { bn: 'ফ্রি রুম', en: 'Available Rooms' },
  total_income: { bn: 'মোট আয়', en: 'Total Income' },
  total_expense: { bn: 'মোট ব্যয়', en: 'Total Expense' },
  weekly_report: { bn: 'সাপ্তাহিক আয়-ব্যয় রিপোর্ট', en: 'Weekly Income-Expense Report' },
  weekly_report_subtitle: { bn: 'বিগত ৭ দিনের আর্থিক লেনদেনের চিত্র', en: 'Financial transactions of the last 7 days' },
  last_7_days: { bn: 'বিগত ৭ দিনের আর্থিক লেনদেনের চিত্র', en: 'Financial transactions of the last 7 days' },
  income: { bn: 'আয়', en: 'Income' },
  expense: { bn: 'ব্যয়', en: 'Expense' },
  room_status: { bn: 'রুম স্ট্যাটাস', en: 'Room Status' },
  room_status_subtitle: { bn: 'রুমের বর্তমান অবস্থা', en: 'Current room status' },
  booked_rooms: { bn: 'বুকড রুম', en: 'Booked Rooms' },
  maintenance: { bn: 'মেইনটেন্যান্স', en: 'Maintenance' },
  available: { bn: 'ফ্রি', en: 'Available' },
  occupied: { bn: 'বুকড', en: 'Occupied' },
  occupancy_rate: { bn: 'অকুপেন্সি রেট', en: 'Occupancy Rate' },

  // Guests
  guest_management: { bn: 'গেস্ট ম্যানেজমেন্ট', en: 'Guest Management' },
  guest_management_subtitle: { bn: 'আপনার হোটেলের সকল গেস্টদের তথ্য ও হিস্ট্রি এখানে দেখুন।', en: 'View information and history of all your hotel guests here.' },
  guest_database: { bn: 'গেস্ট ডাটাবেজ', en: 'Guest Database' },
  daily_guest_log: { bn: 'ডেইলি গেস্ট লগ', en: 'Daily Guest Log' },
  search_guest_placeholder: { bn: 'নাম, ফোন নম্বর অথবা NID দিয়ে খুঁজুন...', en: 'Search by name, phone, or NID...' },
  edit_profile: { bn: 'এডিট প্রোফাইল', en: 'Edit Profile' },
  currently_staying: { bn: 'বর্তমানে অবস্থানরত', en: 'Currently Staying' },
  last_visit: { bn: 'শেষ ভিজিট', en: 'Last Visit' },
  view_history: { bn: 'ভিউ হিস্ট্রি', en: 'View History' },
  member_search_results: { bn: 'মেম্বার সার্চ রেজাল্ট', en: 'Member Search Results' },
  additional_member: { bn: 'অতিরিক্ত মেম্বার', en: 'Additional Member' },
  not_provided: { bn: 'প্রদান করা হয়নি', en: 'Not Provided' },
  primary_guest: { bn: 'প্রধান গেস্ট', en: 'Primary Guest' },
  view_booking_history: { bn: 'বুকিং হিস্ট্রি দেখুন', en: 'View Booking History' },
  todays_guest_list: { bn: 'আজকের গেস্ট লিস্ট', en: 'Today\'s Guest List' },
  total_guests: { bn: 'মোট গেস্ট', en: 'Total Guests' },
  guest_name: { bn: 'গেস্টের নাম', en: 'Guest Name' },
  type: { bn: 'টাইপ', en: 'Type' },
  member: { bn: 'মেম্বার', en: 'Member' },
  no_guests_today: { bn: 'আজ কোনো গেস্ট নেই।', en: 'No guests today.' },
  booking_history: { bn: 'বুকিং হিস্ট্রি', en: 'Booking History' },
  all_booking_info_of: { bn: '-এর সকল বুকিং তথ্য', en: 'All booking information of' },
  accompanying_members: { bn: 'সাথে থাকা মেম্বারগণ', en: 'Accompanying Members' },
  no_booking_history_found: { bn: 'কোনো বুকিং হিস্ট্রি পাওয়া যায়নি।', en: 'No booking history found.' },
  profile_edit: { bn: 'প্রোফাইল এডিট', en: 'Profile Edit' },
  update_guest_info: { bn: 'গেস্টের তথ্য আপডেট করুন', en: 'Update Guest Info' },
  email_optional: { bn: 'ইমেইল (ঐচ্ছিক)', en: 'Email (Optional)' },
  nid_photo: { bn: 'NID ফটো', en: 'NID Photo' },
  change_photo: { bn: 'ফটো পরিবর্তন করুন', en: 'Change Photo' },
  upload_nid_photo: { bn: 'NID ফটো আপলোড করুন', en: 'Upload NID Photo' },
  updating: { bn: 'আপডেট হচ্ছে', en: 'Updating' },

  // Settings
  settings_subtitle: { bn: 'আপনার হোটেলের তথ্য ও কনফিগারেশন পরিবর্তন করুন।', en: 'Change your hotel information and configuration.' },
  hotel_general_info: { bn: 'হোটেলের সাধারণ তথ্য', en: 'Hotel General Information' },
  basic_info_visible_to_guests: { bn: 'মৌলিক তথ্য যা গেস্টদের কাছে দৃশ্যমান হবে', en: 'Basic information that will be visible to guests' },
  hotel_name: { bn: 'হোটেলের নাম', en: 'Hotel Name' },
  save_settings: { bn: 'সেটিংস সেভ করুন', en: 'Save Settings' },
  settings_saved_success: { bn: 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে!', en: 'Settings saved successfully!' },
  settings_save_error: { bn: 'সেটিংস সংরক্ষণ করতে সমস্যা হয়েছে।', en: 'Error saving settings.' },
  hotel_info: { bn: 'হোটেল তথ্য', en: 'Hotel Info' },
  contact_email: { bn: 'যোগাযোগের ইমেইল', en: 'Contact Email' },
  currency: { bn: 'কারেন্সি', en: 'Currency' },
  language: { bn: 'ভাষা', en: 'Language' },

  // Transactions
  transactions_title: { bn: 'আয়-ব্যয়', en: 'Income-Expense' },
  transactions_subtitle: { bn: 'হোটেলের দৈনন্দিন আয়-ব্যয়ের সঠিক হিসাব রাখুন।', en: 'Keep accurate records of daily hotel income and expenses.' },
  new_entry: { bn: 'নতুন এন্ট্রি', en: 'New Entry' },
  net_balance: { bn: 'নিট ব্যালেন্স', en: 'Net Balance' },
  all_transactions: { bn: 'সব লেনদেন', en: 'All Transactions' },
  date: { bn: 'তারিখ', en: 'Date' },
  amount: { bn: 'পরিমাণ', en: 'Amount' },
  actions: { bn: 'অ্যাকশন', en: 'Actions' },
  delete: { bn: 'ডিলিট', en: 'Delete' },
  clean_data: { bn: 'ডাটা ক্লিন', en: 'Clean Data' },
  clear_month: { bn: 'মাসের হিসাব মুছুন', en: 'Clear Month Data' },
  confirm_delete: { bn: 'আপনি কি নিশ্চিত যে আপনি এটি ডিলিট করতে চান?', en: 'Are you sure you want to delete this?' },
  confirm_clear_month: { bn: 'আপনি কি নিশ্চিত যে আপনি এই মাসের সব হিসাব মুছতে চান?', en: 'Are you sure you want to clear all data for this month?' },
  select_month: { bn: 'মাস নির্বাচন করুন', en: 'Select Month' },
  no_description: { bn: 'কোন বিবরণ নেই', en: 'No description' },
  save: { bn: 'সংরক্ষণ করুন', en: 'Save' },
  cancel: { bn: 'বাতিল', en: 'Cancel' },
  new_transaction: { bn: 'নতুন লেনদেন', en: 'New Transaction' },
  transaction_details: { bn: 'আয় বা ব্যয়ের তথ্য যোগ করুন', en: 'Add income or expense information' },
  category_placeholder: { bn: 'যেমন: রুম ভাড়া, মেইনটেন্যান্স', en: 'e.g., Room Rent, Maintenance' },
  description_placeholder: { bn: 'লেনদেন সম্পর্কে বিস্তারিত লিখুন...', en: 'Write details about the transaction...' },

  // Rooms
  room_management: { bn: 'রুম ম্যানেজমেন্ট', en: 'Room Management' },
  room_subtitle: { bn: 'হোটেলের সকল রুমের তালিকা এবং বর্তমান অবস্থা।', en: 'List of all hotel rooms and their current status.' },
  add_room: { bn: 'নতুন রুম যোগ করুন', en: 'Add New Room' },
  search_room: { bn: 'রুম নম্বর দিয়ে খুঁজুন...', en: 'Search by room number...' },
  filter: { bn: 'ফিল্টার', en: 'Filter' },
  sort: { bn: 'সর্ট', en: 'Sort' },
  all_rooms: { bn: 'সব রুম', en: 'All Rooms' },
  room_number: { bn: 'রুম নম্বর', en: 'Room Number' },
  price: { bn: 'ভাড়া', en: 'Price' },
  status: { bn: 'স্ট্যাটাস', en: 'Status' },
  night: { bn: 'রাত', en: 'Night' },
  edit: { bn: 'এডিট', en: 'Edit' },
  service: { bn: 'সার্ভিস', en: 'Service' },
  search_room_placeholder: { bn: 'রুম নম্বর দিয়ে খুঁজুন...', en: 'Search by room number...' },
  edit_room_info: { bn: 'রুমের তথ্য পরিবর্তন করুন', en: 'Edit Room Info' },
  provide_room_details: { bn: 'রুমের বিস্তারিত তথ্য প্রদান করুন', en: 'Provide room details' },
  room_type: { bn: 'রুমের ধরন', en: 'Room Type' },
  single: { bn: 'সিঙ্গেল', en: 'Single' },
  double: { bn: 'ডাবল', en: 'Double' },
  suite: { bn: 'সুইট', en: 'Suite' },
  nightly_rent: { bn: 'প্রতি রাতের ভাড়া', en: 'Nightly Rent' },
  room_category: { bn: 'রুম ক্যাটাগরি', en: 'Room Category' },
  current_status: { bn: 'বর্তমান অবস্থা', en: 'Current Status' },
  update_info: { bn: 'তথ্য আপডেট করুন', en: 'Update Info' },
  save_room: { bn: 'রুম সেভ করুন', en: 'Save Room' },
  maintenance_schedule: { bn: 'মেইনটেন্যান্স শিডিউল', en: 'Maintenance Schedule' },
  update_maintenance_schedule: { bn: 'মেইনটেন্যান্স শিডিউল আপডেট করুন', en: 'Update Maintenance Schedule' },
  start_date: { bn: 'শুরুর তারিখ', en: 'Start Date' },
  end_date: { bn: 'শেষের তারিখ', en: 'End Date' },
  maintenance_description: { bn: 'মেইনটেন্যান্স বিবরণ', en: 'Maintenance Description' },
  maintenance_description_placeholder: { bn: 'মেইনটেন্যান্স সম্পর্কে বিস্তারিত লিখুন...', en: 'Write details about maintenance...' },
  scheduled: { bn: 'শিডিউল করা', en: 'Scheduled' },
  in_progress: { bn: 'চলমান', en: 'In-Progress' },
  completed: { bn: 'সম্পন্ন', en: 'Completed' },
  update_schedule: { bn: 'শিডিউল আপডেট করুন', en: 'Update Schedule' },
  save_schedule: { bn: 'শিডিউল সেভ করুন', en: 'Save Schedule' },
  maintenance_subtitle: { bn: 'রুমের মেইনটেন্যান্স এবং মেরামতের হিসাব রাখুন।', en: 'Keep track of room maintenance and repairs.' },
  calendar: { bn: 'ক্যালেন্ডার', en: 'Calendar' },
  list: { bn: 'লিস্ট', en: 'List' },
  no_maintenance_schedule: { bn: 'কোন মেইনটেন্যান্স শিডিউল নেই', en: 'No maintenance schedule' },
  today: { bn: 'আজ', en: 'Today' },
  locale: { bn: 'bn', en: 'en' },
  weekdays: { bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },

  // Bookings
  booking_checkin: { bn: 'বুকিং ও চেক-ইন', en: 'Bookings & Check-in' },
  booking_subtitle: { bn: 'রুম বুকিং এবং গেস্ট চেক-ইন ম্যানেজ করুন।', en: 'Manage room bookings and guest check-ins.' },
  new_booking: { bn: 'নতুন বুকিং', en: 'New Booking' },
  active_bookings: { bn: 'অ্যাক্টিভ বুকিং', en: 'Active Bookings' },
  past_bookings: { bn: 'পুরানো রেকর্ড', en: 'Past Records' },
  room: { bn: 'রুম', en: 'Room' },
  check_in: { bn: 'চেক-ইন', en: 'Check-in' },
  check_out: { bn: 'চেক-আউট', en: 'Check-out' },
  details: { bn: 'বিস্তারিত', en: 'Details' },
  search_booking_placeholder: { bn: 'গেস্টের নাম বা ফোন নম্বর দিয়ে খুঁজুন...', en: 'Search by guest name or phone number...' },
  guest: { bn: 'গেস্ট', en: 'Guest' },
  payment: { bn: 'পেমেন্ট', en: 'Payment' },
  paid: { bn: 'পেইড', en: 'Paid' },
  unpaid: { bn: 'আনপেইড', en: 'Unpaid' },
  partial: { bn: 'আংশিক', en: 'Partial' },
  booked: { bn: 'বুকড', en: 'Booked' },
  checked_in: { bn: 'চেক-ইন', en: 'Checked-in' },
  checked_out: { bn: 'চেক-আউট', en: 'Checked-out' },
  cancelled: { bn: 'বাতিল', en: 'Cancelled' },
  booking_details: { bn: 'বুকিং বিস্তারিত', en: 'Booking Details' },
  guest_details_subtitle: { bn: 'গেস্ট এবং মেম্বারদের পূর্ণাঙ্গ তথ্য', en: 'Complete information of guest and members' },
  main_guest: { bn: 'প্রধান গেস্ট', en: 'Main Guest' },
  phone_label: { bn: 'ফোন', en: 'Phone' },
  phone_number: { bn: 'ফোন নম্বর', en: 'Phone Number' },
  nid_label: { bn: 'NID নম্বর', en: 'NID Number' },
  nid_number: { bn: 'NID নম্বর', en: 'NID Number' },
  optional: { bn: 'ঐচ্ছিক', en: 'Optional' },
  additional_members: { bn: 'অতিরিক্ত মেম্বার', en: 'Additional Members' },
  booking_payment_info: { bn: 'বুকিং ও পেমেন্ট তথ্য', en: 'Booking & Payment Info' },
  total_rent: { bn: 'মোট ভাড়া', en: 'Total Rent' },
  advance_payment: { bn: 'অগ্রিম প্রদান', en: 'Advance Payment' },
  due_amount: { bn: 'বাকি টাকা', en: 'Due Amount' },
  create_new_booking: { bn: 'নতুন বুকিং তৈরি করুন', en: 'Create New Booking' },
  select_guest_room: { bn: 'গেস্টের তথ্য এবং রুম নির্বাচন করুন', en: 'Select guest info and room' },
  main_guest_info: { bn: 'প্রধান গেস্টের তথ্য', en: 'Main Guest Info' },
  enter_name: { bn: 'নাম লিখুন', en: 'Enter Name' },
  phone_placeholder: { bn: '০১৭XXXXXXXX', en: '017XXXXXXXX' },
  enter_nid: { bn: 'NID নম্বর লিখুন', en: 'Enter NID Number' },
  upload_photo: { bn: 'ফটো আপলোড করুন', en: 'Upload Photo' },
  photo_selected: { bn: 'ফটো সিলেক্ট করা হয়েছে', en: 'Photo Selected' },
  select_room: { bn: 'রুম সিলেক্ট করুন', en: 'Select Room' },
  guest_count: { bn: 'গেস্ট সংখ্যা', en: 'Guest Count' },
  persons: { bn: 'জন', en: 'Persons' },
  member_info: { bn: 'মেম্বারের তথ্য', en: 'Member Info' },
  checkin_date: { bn: 'চেক-ইন তারিখ', en: 'Check-in Date' },
  checkout_date: { bn: 'চেক-আউট তারিখ', en: 'Check-out Date' },
  confirm_booking: { bn: 'বুকিং নিশ্চিত করুন', en: 'Confirm Booking' },
  close: { bn: 'বন্ধ করুন', en: 'Close' },
  view_details: { bn: 'বিস্তারিত দেখুন', en: 'View Details' },
  ac: { bn: 'এসি', en: 'AC' },
  non_ac: { bn: 'নন-এসি', en: 'Non-AC' },
  start: { bn: 'শুরু', en: 'Start' },
  end: { bn: 'শেষ', en: 'End' },
  complete: { bn: 'সম্পন্ন', en: 'Complete' },
  maintenance_details: { bn: 'মেইনটেন্যান্স বিস্তারিত', en: 'Maintenance Details' },

  // Guests Profile
  guest_subtitle: { bn: 'গেস্ট প্রোফাইল এবং তাদের ইতিহাস ম্যানেজ করুন।', en: 'Manage guest profiles and their history.' },
  search_guest: { bn: 'নাম, ফোন বা NID দিয়ে খুঁজুন...', en: 'Search by name, phone or NID...' },
  daily_log: { bn: 'ডেইলি গেস্ট লগ', en: 'Daily Guest Log' },
  all_guests: { bn: 'সকল গেস্ট', en: 'All Guests' },
  phone: { bn: 'ফোন', en: 'Phone' },
  nid: { bn: 'NID', en: 'NID' },
  history: { bn: 'ইতিহাস', en: 'History' },
  address: { bn: 'ঠিকানা', en: 'Address' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => any;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved as Language) || 'bn';
  });

  useEffect(() => {
    localStorage.setItem('app_language', language);
  }, [language]);

  const t = (key: string) => {
    if (!translations[key]) return key;
    return translations[key][language];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
