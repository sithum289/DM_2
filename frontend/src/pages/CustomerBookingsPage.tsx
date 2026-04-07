import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, LinearProgress, Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid, TextField, MenuItem, Alert, Snackbar } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Invoice, ServiceBooking, TechnicianNote, Vehicle, bookingAPI, invoiceAPI, technicianNoteAPI, vehicleAPI } from '../services/api';

const statusColor = (status: string) => ({ PENDING: 'warning', CONFIRMED: 'info', IN_PROGRESS: 'info', COMPLETED: 'success', CANCELLED: 'error' }[status] || 'default') as 'warning' | 'info' | 'success' | 'error' | 'default';

const emptyBooking = (customerId: number): ServiceBooking => ({
  customerId,
  vehicleId: 0,
  serviceType: '',
  scheduledDate: new Date().toISOString().slice(0, 16),
  status: 'PENDING',
  estimatedCost: 0,
  notes: '',
});

const CustomerBookingsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [latestNotes, setLatestNotes] = useState<Record<number, TechnicianNote | null>>({});
  const [invoices, setInvoices] = useState<Record<number, Invoice | null>>({});
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState<ServiceBooking>(emptyBooking(user?.customerId || 0));
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const loadData = async () => {
    if (!user?.customerId) {
      setLoading(false);
      return;
    }
    try {
      const [bookingResponse, vehicleResponse] = await Promise.all([
        bookingAPI.getByCustomer(user.customerId),
        vehicleAPI.getByCustomer(user.customerId),
      ]);
      setBookings(bookingResponse.data);
      setVehicles(vehicleResponse.data);

      const noteEntries = await Promise.all(bookingResponse.data.map(async (booking) => {
        try {
          const response = await technicianNoteAPI.getLatestByBooking(booking.bookingId!);
          return [booking.bookingId!, response.data] as const;
        } catch {
          return [booking.bookingId!, null] as const;
        }
      }));
      setLatestNotes(Object.fromEntries(noteEntries));

      const invoiceEntries = await Promise.all(bookingResponse.data.map(async (booking) => {
        try {
          const response = await invoiceAPI.getByBooking(booking.bookingId!);
          return [booking.bookingId!, response.data] as const;
        } catch {
          return [booking.bookingId!, null] as const;
        }
      }));
      setInvoices(Object.fromEntries(invoiceEntries));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFormData(emptyBooking(user?.customerId || 0));
    loadData();
  }, [user?.customerId]);

  const handleCreateBooking = async () => {
    try {
      await bookingAPI.create(formData);
      setOpenDialog(false);
      setFormData(emptyBooking(user?.customerId || 0));
      setSnackbar({ open: true, message: 'Booking saved in Oracle and sent to admin for approval', severity: 'success' });
      loadData();
    } catch {
      setSnackbar({ open: true, message: 'Failed to create booking', severity: 'error' });
    }
  };

  const handlePay = async (booking: ServiceBooking) => {
    try {
      const amount = invoices[booking.bookingId!]?.totalAmount || booking.estimatedCost || 0;
      await invoiceAPI.payForBooking(booking.bookingId!, amount, 'CARD');
      setSnackbar({ open: true, message: 'Payment completed successfully', severity: 'success' });
      loadData();
    } catch {
      setSnackbar({ open: true, message: 'Payment failed', severity: 'error' });
    }
  };

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>My Bookings</Typography>
        <Button variant="contained" onClick={() => setOpenDialog(true)}>Create Service Booking</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Vehicle</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Scheduled</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Technician Update</TableCell>
              <TableCell>Payment</TableCell>
              <TableCell>Support</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center">No bookings found</TableCell></TableRow>
            ) : bookings.map((booking) => {
              const invoice = invoices[booking.bookingId!] || null;
              const note = latestNotes[booking.bookingId!] || null;
              return (
                <TableRow key={booking.bookingId}>
                  <TableCell>{booking.vehicleLabel || booking.vehicleId}</TableCell>
                  <TableCell>{booking.serviceType}</TableCell>
                  <TableCell>{booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleString() : 'Waiting for admin scheduling'}</TableCell>
                  <TableCell><Chip label={booking.status} color={statusColor(booking.status)} size="small" /></TableCell>
                  <TableCell>{note ? `${note.noteContent} (${note.technicianName})` : 'No technician update yet'}</TableCell>
                  <TableCell>
                    {invoice?.paymentStatus === 'PAID' ? (
                      <Chip label="Paid" color="success" size="small" />
                    ) : booking.status === 'COMPLETED' ? (
                      <Button size="small" variant="contained" onClick={() => handlePay(booking)}>
                        Pay ${invoice?.totalAmount || booking.estimatedCost || 0}
                      </Button>
                    ) : (
                      'Not ready'
                    )}
                  </TableCell>
                  <TableCell>
                    {['COMPLETED', 'CANCELLED'].includes(booking.status) ? (
                      <Button size="small" variant="outlined" onClick={() => navigate('/customer/complaints')}>
                        Raise Complaint
                      </Button>
                    ) : (
                      'No action'
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Service Booking</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <TextField select fullWidth label="Vehicle" value={formData.vehicleId} onChange={(e) => setFormData({ ...formData, vehicleId: Number(e.target.value) })}>
                {vehicles.map((vehicle) => <MenuItem key={vehicle.vehicleId} value={vehicle.vehicleId}>{vehicle.make} {vehicle.model} ({vehicle.licensePlate})</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Service Type" value={formData.serviceType} onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth type="datetime-local" label="Preferred Date & Time" value={formData.scheduledDate || ''} onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth multiline rows={3} label="Notes" value={formData.notes || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpenDialog(false)}>Cancel</Button><Button onClick={handleCreateBooking} variant="contained">Submit Booking</Button></DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default CustomerBookingsPage;
