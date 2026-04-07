import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export interface Customer {
  customerId?: number;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  photoUrl?: string;
  dateJoined?: string;
}

export interface Vehicle {
  vehicleId?: number;
  customerId?: number;
  customerName?: string;
  make: string;
  model: string;
  year: number;
  color?: string;
  licensePlate: string;
  vin?: string;
  mileage?: number;
  photoUrl?: string;
}

export interface VehiclePayload {
  customerId: number;
  make: string;
  model: string;
  year: number;
  color?: string;
  licensePlate: string;
  vin?: string;
  mileage?: number;
}

export interface ServiceBooking {
  bookingId?: number;
  customerId: number;
  customerName?: string;
  vehicleId: number;
  vehicleLabel?: string;
  serviceType: string;
  bookingDate?: string;
  scheduledDate?: string;
  status: string;
  technicianName?: string;
  estimatedCost?: number;
  notes?: string;
}

export interface SparePart {
  partId?: number;
  partName: string;
  partNumber: string;
  category?: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel?: number;
  supplierName?: string;
  photoUrl?: string;
}

export interface TechnicianNote {
  id?: string;
  bookingId: number;
  vehicleId: number;
  technicianId?: number;
  technicianName: string;
  noteContent: string;
  createdAt?: string;
  photoUrls?: string[];
  severity?: string;
}

export interface ServiceHistoryRecord {
  id?: string;
  customerId?: number;
  vehicleId: number;
  bookingId: number;
  serviceType: string;
  serviceDate?: string;
  technicianName?: string;
  partsUsed?: Array<Record<string, unknown>>;
  serviceOutcome?: string;
  photoUrls?: string[];
  mileageAtService?: number;
}

export interface Complaint {
  id?: string;
  customerId: number;
  bookingId: number;
  complaintTitle: string;
  complaintDescription: string;
  status?: string;
  submittedAt?: string;
  resolvedAt?: string;
  resolution?: string;
  photoUrls?: string[];
  satisfactionRating?: number;
}

export interface Invoice {
  invoiceId?: number;
  bookingId: number;
  invoiceDate?: string;
  totalAmount: number;
  paymentStatus?: string;
  paymentMethod?: string;
  dueDate?: string;
}

export const customerAPI = {
  getAll: () => api.get<Customer[]>('/customers'),
  getById: (id: number) => api.get<Customer>(`/customers/${id}`),
  create: (customer: FormData) => api.post<Customer>('/customers', customer, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, customer: FormData) => api.put<Customer>(`/customers/${id}`, customer, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/customers/${id}`),
  search: (name: string) => api.get<Customer[]>('/customers/search', { params: { name } }),
};

export const vehicleAPI = {
  getAll: () => api.get<Vehicle[]>('/vehicles'),
  getById: (id: number) => api.get<Vehicle>(`/vehicles/${id}`),
  getByCustomer: (customerId: number) => api.get<Vehicle[]>(`/vehicles/customer/${customerId}`),
  create: (vehicle: FormData) => api.post<Vehicle>('/vehicles', vehicle, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, vehicle: FormData) => api.put<Vehicle>(`/vehicles/${id}`, vehicle, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/vehicles/${id}`),
};

export const bookingAPI = {
  getAll: () => api.get<ServiceBooking[]>('/bookings'),
  getById: (id: number) => api.get<ServiceBooking>(`/bookings/${id}`),
  create: (booking: ServiceBooking) => api.post<ServiceBooking>('/bookings', booking),
  update: (id: number, booking: ServiceBooking) => api.put<ServiceBooking>(`/bookings/${id}`, booking),
  updateStatus: (id: number, status: string) => api.put<ServiceBooking>(`/bookings/${id}/status`, null, { params: { status } }),
  delete: (id: number) => api.delete(`/bookings/${id}`),
  getByCustomer: (customerId: number) => api.get<ServiceBooking[]>(`/bookings/customer/${customerId}`),
  getByVehicle: (vehicleId: number) => api.get<ServiceBooking[]>(`/bookings/vehicle/${vehicleId}`),
};

export const sparePartAPI = {
  getAll: () => api.get<SparePart[]>('/spare-parts'),
  getById: (id: number) => api.get<SparePart>(`/spare-parts/${id}`),
  create: (part: FormData) => api.post<SparePart>('/spare-parts', part, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, part: FormData) => api.put<SparePart>(`/spare-parts/${id}`, part, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/spare-parts/${id}`),
  search: (name: string) => api.get<SparePart[]>('/spare-parts/search', { params: { name } }),
};

export const technicianNoteAPI = {
  getByBooking: (bookingId: number) => api.get<TechnicianNote[]>('/mongo/technician-notes', { params: { bookingId } }),
  getLatestByBooking: (bookingId: number) => api.get<TechnicianNote>('/mongo/technician-notes/latest', { params: { bookingId } }),
  create: (note: TechnicianNote) => api.post<TechnicianNote>('/mongo/technician-notes', note),
};

export const serviceHistoryAPI = {
  getByCustomer: (customerId: number) => api.get<ServiceHistoryRecord[]>('/mongo/service-history', { params: { customerId } }),
  getByVehicle: (vehicleId: number) => api.get<ServiceHistoryRecord[]>('/mongo/service-history', { params: { vehicleId } }),
  getByBooking: (bookingId: number) => api.get<ServiceHistoryRecord[]>('/mongo/service-history', { params: { bookingId } }),
  create: (history: ServiceHistoryRecord) => api.post<ServiceHistoryRecord>('/mongo/service-history', history),
};

export const complaintAPI = {
  getAll: () => api.get<Complaint[]>('/mongo/complaints'),
  getByCustomer: (customerId: number) => api.get<Complaint[]>('/mongo/complaints', { params: { customerId } }),
  getByBooking: (bookingId: number) => api.get<Complaint[]>('/mongo/complaints', { params: { bookingId } }),
  create: (complaint: Complaint) => api.post<Complaint>('/mongo/complaints', complaint),
  update: (id: string, complaint: Complaint) => api.put<Complaint>(`/mongo/complaints/${id}`, complaint),
};

export const invoiceAPI = {
  getByBooking: (bookingId: number) => api.get<Invoice>(`/invoices/booking/${bookingId}`),
  createForBooking: (bookingId: number) => api.post<Invoice>(`/invoices/booking/${bookingId}`),
  payForBooking: (bookingId: number, amount: number, paymentMethod: string) => api.post<Invoice>(`/invoices/booking/${bookingId}/pay`, { amount, paymentMethod }),
};

export default api;
