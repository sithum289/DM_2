import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Alert,
  Snackbar,
  Chip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { Add, Edit, Delete, Search } from '@mui/icons-material';
import { Customer, ServiceBooking, Vehicle, bookingAPI, customerAPI, vehicleAPI } from '../services/api';

const TECHNICIAN_OPTIONS = ['John Technician'];

const emptyBooking = (): ServiceBooking => ({
  customerId: 0,
  vehicleId: 0,
  serviceType: '',
  scheduledDate: new Date().toISOString().slice(0, 16),
  status: 'PENDING',
  technicianName: '',
  estimatedCost: 0,
  notes: '',
});

const statusColor = (status: string) => ({
  PENDING: 'warning',
  CONFIRMED: 'info',
  IN_PROGRESS: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'error',
}[status] || 'default') as 'warning' | 'info' | 'primary' | 'success' | 'error' | 'default';

const statusLabel = (status: string) => status.replace('_', ' ');

const needsAction = (booking: ServiceBooking) =>
  booking.status === 'PENDING' || (booking.status !== 'COMPLETED' && booking.status !== 'CANCELLED' && !booking.technicianName);

const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingBooking, setEditingBooking] = useState<ServiceBooking | null>(null);
  const [formData, setFormData] = useState<ServiceBooking>(emptyBooking());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'needs-action'>('needs-action');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    fetchBookings();
    fetchCustomers();
    fetchVehicles();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.getAll();
      setBookings(response.data);
    } catch {
      setSnackbar({ open: true, message: 'Error fetching bookings', severity: 'error' });
    }
  };

  const fetchCustomers = async () => {
    const response = await customerAPI.getAll();
    setCustomers(response.data);
  };

  const fetchVehicles = async () => {
    const response = await vehicleAPI.getAll();
    setVehicles(response.data);
  };

  const resetDialog = () => {
    setOpenDialog(false);
    setEditingBooking(null);
    setFormData(emptyBooking());
  };

  const handleSubmit = async () => {
    try {
      if (editingBooking?.bookingId) {
        await bookingAPI.update(editingBooking.bookingId, formData);
        setSnackbar({ open: true, message: 'Booking updated successfully', severity: 'success' });
      } else {
        await bookingAPI.create(formData);
        setSnackbar({ open: true, message: 'Booking created successfully', severity: 'success' });
      }
      resetDialog();
      fetchBookings();
    } catch {
      setSnackbar({ open: true, message: 'Error saving booking', severity: 'error' });
    }
  };

  const handleEdit = (booking: ServiceBooking) => {
    setEditingBooking(booking);
    setFormData({
      customerId: booking.customerId,
      vehicleId: booking.vehicleId,
      serviceType: booking.serviceType,
      scheduledDate: booking.scheduledDate ? booking.scheduledDate.slice(0, 16) : new Date().toISOString().slice(0, 16),
      status: booking.status,
      technicianName: booking.technicianName || '',
      estimatedCost: booking.estimatedCost || 0,
      notes: booking.notes || '',
    });
    setOpenDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;
    try {
      await bookingAPI.delete(id);
      setSnackbar({ open: true, message: 'Booking deleted successfully', severity: 'success' });
      fetchBookings();
    } catch {
      setSnackbar({ open: true, message: 'Error deleting booking', severity: 'error' });
    }
  };

  const updateBookingFlow = async (booking: ServiceBooking, updates: Partial<ServiceBooking>, message: string) => {
    try {
      await bookingAPI.update(booking.bookingId!, {
        ...booking,
        ...updates,
        customerId: booking.customerId,
        vehicleId: booking.vehicleId,
      });
      setSnackbar({ open: true, message, severity: 'success' });
      fetchBookings();
    } catch {
      setSnackbar({ open: true, message: 'Booking update failed', severity: 'error' });
    }
  };

  const approveBooking = (booking: ServiceBooking) => {
    updateBookingFlow(
      booking,
      {
        status: 'CONFIRMED',
        scheduledDate: booking.scheduledDate || new Date().toISOString(),
      },
      'Booking approved'
    );
  };

  const assignTechnician = (booking: ServiceBooking, technicianName: string) => {
    updateBookingFlow(
      booking,
      {
        status: booking.status === 'PENDING' ? 'CONFIRMED' : booking.status,
        technicianName,
      },
      `Assigned to ${technicianName}`
    );
  };

  const getCustomerName = (customerId: number) => customers.find(c => c.customerId === customerId)?.fullName || 'Unknown';
  const getVehicleInfo = (vehicleId: number) => {
    const vehicle = vehicles.find(v => v.vehicleId === vehicleId);
    return vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.licensePlate})` : bookings.find(b => b.vehicleId === vehicleId)?.vehicleLabel || 'Unknown';
  };

  const filteredBookings = bookings
    .filter((booking) => {
      if (filterMode === 'needs-action') {
        return needsAction(booking);
      }
      return true;
    })
    .filter(booking =>
      [booking.serviceType, booking.customerName || getCustomerName(booking.customerId), booking.vehicleLabel || '', booking.status, booking.technicianName || '']
        .some(value => value.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const needsActionCount = bookings.filter(needsAction).length;
  const completedCount = bookings.filter((booking) => booking.status === 'COMPLETED').length;
  const inProgressCount = bookings.filter((booking) => booking.status === 'IN_PROGRESS').length;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Service Bookings</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditingBooking(null); setFormData(emptyBooking()); setOpenDialog(true); }} sx={{ borderRadius: 2 }}>
          Add Booking
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
          <TextField placeholder="Search bookings..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} sx={{ flexGrow: 1, minWidth: 260 }} />
          <IconButton color="primary"><Search /></IconButton>
          <ToggleButtonGroup
            value={filterMode}
            exclusive
            onChange={(_, value) => value && setFilterMode(value)}
            size="small"
          >
            <ToggleButton value="needs-action">Needs Action</ToggleButton>
            <ToggleButton value="all">All</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Box display="flex" gap={1} flexWrap="wrap" mt={2}>
          <Chip label={`Needs Action: ${needsActionCount}`} color="warning" />
          <Chip label={`In Progress: ${inProgressCount}`} color="primary" variant="outlined" />
          <Chip label={`Completed: ${completedCount}`} color="success" variant="outlined" />
          <Chip label={`Showing: ${filteredBookings.length}`} variant="outlined" />
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Created</TableCell>
              <TableCell>Scheduled</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Vehicle</TableCell>
              <TableCell>Service Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Technician</TableCell>
              <TableCell>Estimated Cost</TableCell>
              <TableCell>Admin Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredBookings.map((booking) => (
              <TableRow key={booking.bookingId} hover>
                <TableCell>{booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : '-'}</TableCell>
                <TableCell>{booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleString() : 'Not scheduled'}</TableCell>
                <TableCell>{booking.customerName || getCustomerName(booking.customerId)}</TableCell>
                <TableCell>{booking.vehicleLabel || getVehicleInfo(booking.vehicleId)}</TableCell>
                <TableCell>{booking.serviceType}</TableCell>
                <TableCell><Chip label={statusLabel(booking.status)} color={statusColor(booking.status)} size="small" /></TableCell>
                <TableCell>{booking.technicianName ? <Chip label={booking.technicianName} variant="outlined" size="small" /> : <Chip label="Unassigned" color="warning" size="small" />}</TableCell>
                <TableCell>${booking.estimatedCost || 0}</TableCell>
                <TableCell>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {booking.status === 'PENDING' && (
                      <Button size="small" variant="contained" onClick={() => approveBooking(booking)}>Approve</Button>
                    )}
                    <Button size="small" variant="outlined" onClick={() => handleEdit(booking)}>Reschedule</Button>
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                      <Select
                        displayEmpty
                        value=""
                        onChange={(e) => assignTechnician(booking, String(e.target.value))}
                        renderValue={() => booking.technicianName || 'Assign Technician'}
                      >
                        {TECHNICIAN_OPTIONS.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
                      </Select>
                    </FormControl>
                    <IconButton onClick={() => handleEdit(booking)} color="primary"><Edit /></IconButton>
                    <IconButton onClick={() => handleDelete(booking.bookingId!)} color="error"><Delete /></IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={resetDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingBooking ? 'Review Booking' : 'Add New Booking'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Customer</InputLabel>
                <Select value={formData.customerId} label="Customer" onChange={(e) => setFormData({ ...formData, customerId: Number(e.target.value), vehicleId: 0 })}>
                  {customers.map((customer) => <MenuItem key={customer.customerId} value={customer.customerId}>{customer.fullName}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Vehicle</InputLabel>
                <Select value={formData.vehicleId} label="Vehicle" onChange={(e) => setFormData({ ...formData, vehicleId: Number(e.target.value) })}>
                  {vehicles.filter(v => formData.customerId === 0 || v.customerId === formData.customerId).map((vehicle) => (
                    <MenuItem key={vehicle.vehicleId} value={vehicle.vehicleId}>{vehicle.make} {vehicle.model} ({vehicle.licensePlate})</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Service Type" value={formData.serviceType} onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Scheduled Date" type="datetime-local" value={formData.scheduledDate || ''} onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={formData.status} label="Status" onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="COMPLETED">Completed</MenuItem>
                  <MenuItem value="CANCELLED">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField select fullWidth label="Technician" value={formData.technicianName || ''} onChange={(e) => setFormData({ ...formData, technicianName: e.target.value })}>
                <MenuItem value="">Unassigned</MenuItem>
                {TECHNICIAN_OPTIONS.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Estimated Cost" type="number" value={formData.estimatedCost} onChange={(e) => setFormData({ ...formData, estimatedCost: Number(e.target.value) })} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Notes / Reschedule Reason" multiline rows={3} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={resetDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editingBooking ? 'Save Changes' : 'Create'}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Bookings;
