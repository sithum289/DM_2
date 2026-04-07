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
import { Complaint, complaintAPI } from '../services/api';

const statusColor = (status: string) => ({
  OPEN: 'warning',
  REVIEWING: 'info',
  RESOLVED: 'success',
}[status] || 'default') as 'warning' | 'info' | 'success' | 'default';

const AdminComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({ status: 'REVIEWING', resolution: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const loadComplaints = async () => {
    try {
      const response = await complaintAPI.getAll();
      const sorted = [...response.data].sort((a, b) => {
        const left = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
        const right = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
        return right - left;
      });
      setComplaints(sorted);
    } catch {
      setSnackbar({ open: true, message: 'Failed to load complaints', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const openReviewDialog = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setFormData({
      status: complaint.status || 'REVIEWING',
      resolution: complaint.resolution || '',
    });
    setOpenDialog(true);
  };

  const saveReview = async () => {
    if (!selectedComplaint?.id) {
      return;
    }

    try {
      await complaintAPI.update(selectedComplaint.id, {
        ...selectedComplaint,
        status: formData.status,
        resolution: formData.resolution,
        resolvedAt: formData.status === 'RESOLVED' ? new Date().toISOString() : selectedComplaint.resolvedAt,
      });
      setOpenDialog(false);
      setSnackbar({ open: true, message: 'Complaint updated in MongoDB', severity: 'success' });
      loadComplaints();
    } catch {
      setSnackbar({ open: true, message: 'Failed to update complaint', severity: 'error' });
    }
  };

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Customer Complaints</Typography>
        <Chip label={`Open: ${complaints.filter((item) => (item.status || 'OPEN') !== 'RESOLVED').length}`} color="warning" />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Customer</TableCell>
              <TableCell>Booking</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Submitted</TableCell>
              <TableCell>Resolution</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {complaints.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center">No complaints in MongoDB</TableCell></TableRow>
            ) : complaints.map((complaint) => (
              <TableRow key={complaint.id} hover>
                <TableCell>{complaint.customerId}</TableCell>
                <TableCell>#{complaint.bookingId}</TableCell>
                <TableCell>
                  <Typography sx={{ fontWeight: 600 }}>{complaint.complaintTitle}</Typography>
                  <Typography variant="body2" color="text.secondary">{complaint.complaintDescription}</Typography>
                </TableCell>
                <TableCell><Chip label={complaint.status || 'OPEN'} color={statusColor(complaint.status || 'OPEN')} size="small" /></TableCell>
                <TableCell>{complaint.submittedAt ? new Date(complaint.submittedAt).toLocaleString() : '-'}</TableCell>
                <TableCell>{complaint.resolution || 'Awaiting admin review'}</TableCell>
                <TableCell>
                  <Button size="small" variant="contained" onClick={() => openReviewDialog(complaint)}>
                    Review
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Review Complaint</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label="Status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="OPEN">Open</MenuItem>
                <MenuItem value="REVIEWING">Reviewing</MenuItem>
                <MenuItem value="RESOLVED">Resolved</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Resolution / Admin Reply"
                value={formData.resolution}
                onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={saveReview} variant="contained">Save Update</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminComplaintsPage;
