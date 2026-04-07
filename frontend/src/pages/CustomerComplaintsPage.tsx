import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  LinearProgress,
  MenuItem,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { Complaint, ServiceBooking, bookingAPI, complaintAPI } from '../services/api';

const statusColor = (status: string) => ({
  OPEN: 'warning',
  REVIEWING: 'info',
  RESOLVED: 'success',
}[status] || 'default') as 'warning' | 'info' | 'success' | 'default';

const CustomerComplaintsPage: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const [formData, setFormData] = useState<Complaint>({
    customerId: 0,
    bookingId: 0,
    complaintTitle: '',
    complaintDescription: '',
    status: 'OPEN',
  });

  const loadData = async () => {
    if (!user?.customerId) {
      setLoading(false);
      return;
    }
    try {
      const [complaintResponse, bookingResponse] = await Promise.all([
        complaintAPI.getByCustomer(user.customerId),
        bookingAPI.getByCustomer(user.customerId),
      ]);
      setComplaints(complaintResponse.data);
      setBookings(bookingResponse.data.filter((booking) => ['COMPLETED', 'CANCELLED'].includes(booking.status)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFormData({
      customerId: user?.customerId || 0,
      bookingId: 0,
      complaintTitle: '',
      complaintDescription: '',
      status: 'OPEN',
    });
    loadData();
  }, [user?.customerId]);

  const submitComplaint = async () => {
    try {
      await complaintAPI.create({ ...formData, customerId: user?.customerId || 0, status: 'OPEN' });
      setOpenDialog(false);
      setFormData({
        customerId: user?.customerId || 0,
        bookingId: 0,
        complaintTitle: '',
        complaintDescription: '',
        status: 'OPEN',
      });
      setSnackbar({ open: true, message: 'Complaint saved in MongoDB', severity: 'success' });
      loadData();
    } catch {
      setSnackbar({ open: true, message: 'Failed to save complaint', severity: 'error' });
    }
  };

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Complaints</Typography>
        <Button variant="contained" onClick={() => setOpenDialog(true)}>Submit Complaint</Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Booking</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Submitted</TableCell>
              <TableCell>Resolution</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {complaints.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">No complaints submitted yet</TableCell></TableRow>
            ) : complaints.map((complaint) => (
              <TableRow key={complaint.id}>
                <TableCell>#{complaint.bookingId}</TableCell>
                <TableCell>{complaint.complaintTitle}</TableCell>
                <TableCell>{complaint.complaintDescription}</TableCell>
                <TableCell><Chip label={complaint.status || 'OPEN'} color={statusColor(complaint.status || 'OPEN')} size="small" /></TableCell>
                <TableCell>{complaint.submittedAt ? new Date(complaint.submittedAt).toLocaleString() : '-'}</TableCell>
                <TableCell>{complaint.resolution || 'Pending review'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Complaint</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label="Booking"
                value={formData.bookingId}
                onChange={(e) => setFormData({ ...formData, bookingId: Number(e.target.value) })}
              >
                {bookings.map((booking) => (
                  <MenuItem key={booking.bookingId} value={booking.bookingId}>
                    #{booking.bookingId} - {booking.serviceType}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Title" value={formData.complaintTitle} onChange={(e) => setFormData({ ...formData, complaintTitle: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth multiline rows={4} label="Description" value={formData.complaintDescription} onChange={(e) => setFormData({ ...formData, complaintDescription: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={submitComplaint} variant="contained" disabled={!formData.bookingId || !formData.complaintTitle || !formData.complaintDescription}>Save Complaint</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default CustomerComplaintsPage;
