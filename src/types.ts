export interface Room {
  id?: string;
  number: string;
  type: 'Single' | 'Double' | 'Suite';
  price: number;
  status: 'Available' | 'Occupied' | 'Maintenance';
  isAC: boolean;
}

export interface Guest {
  id?: string;
  name: string;
  phone: string;
  email?: string;
  nidNumber?: string;
  nidPhoto?: string;
  address?: string;
}

export interface GuestMember {
  name: string;
  phone?: string;
  nidNumber?: string;
  nidPhoto?: string;
}

export interface Booking {
  id?: string;
  guestId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  status: 'Booked' | 'Checked-in' | 'Checked-out' | 'Cancelled';
  totalAmount: number;
  paidAmount: number;
  paymentStatus: 'Unpaid' | 'Partial' | 'Paid';
  members: GuestMember[];
}

export interface Transaction {
  id?: string;
  amount: number;
  type: 'Income' | 'Expense';
  category: string;
  date: string;
  description?: string;
}

export interface HotelSettings {
  hotelName: string;
  address?: string;
  phone?: string;
}

export interface MaintenanceSchedule {
  id?: string;
  roomId: string;
  roomNumber: string;
  startDate: string;
  endDate: string;
  description: string;
  status: 'Scheduled' | 'In-Progress' | 'Completed';
}

export interface UserProfile {
  id: string;
  email: string;
  role: 'admin' | 'client';
}
