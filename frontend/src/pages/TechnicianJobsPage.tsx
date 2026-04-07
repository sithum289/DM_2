import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid, TextField, MenuItem, Snackbar, Alert } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { ServiceBooking, TechnicianNote, bookingAPI, technicianNoteAPI } from '../services/api';

const TechnicianJobsPage: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<ServiceBooking[]>([]);
  const [selectedJob, setSelectedJob] = useState<ServiceBooking | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [noteData, setNoteData] = useState<TechnicianNote>({
    bookingId: 0,
    vehicleId: 0,
    technicianName: user?.name || '',
    noteContent: '',
    severity: 'MEDIUM',
    photoUrls: [],
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const loadJobs = async () => {
    const response = await bookingAPI.getAll();
    const activeJobs = response.data.filter((job) => {
      if (job.status === 'COMPLETED' || job.status === 'CANCELLED') {
        return false;
      }
      if (!job.technicianName) {
        return false;
      }
      return job.technicianName.toLowerCase() === (user?.name || '').toLowerCase();
    });
    setJobs(activeJobs);
  };

  useEffect(() => {
    setNoteData((current) => ({ ...current, technicianName: user?.name || '' }));
    loadJobs();
  }, [user?.name]);

  const updateStatus = async (booking: ServiceBooking, status: string) => {
    try {
      await bookingAPI.updateStatus(booking.bookingId!, status);
      setSnackbar({ open: true, message: `Job marked as ${status}`, severity: 'success' });
      loadJobs();
    } catch {
      setSnackbar({ open: true, message: 'Failed to update job status', severity: 'error' });
    }
  };

  const openNoteDialog = (job: ServiceBooking) => {
    setSelectedJob(job);
    setNoteData({
      bookingId: job.bookingId!,
      vehicleId: job.vehicleId,
      technicianName: user?.name || '',
      noteContent: '',
      severity: 'MEDIUM',
      photoUrls: [],
    });
    setOpenDialog(true);
  };

  const submitNote = async () => {
    try {
      await technicianNoteAPI.create(noteData);
      if (selectedJob?.status === 'CONFIRMED') {
        await bookingAPI.updateStatus(selectedJob.bookingId!, 'IN_PROGRESS');
      }
      setOpenDialog(false);
      setSnackbar({ open: true, message: 'Technician note sent to customer', severity: 'success' });
      loadJobs();
    } catch {
      setSnackbar({ open: true, message: 'Failed to save technician note', severity: 'error' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>Assigned Service Jobs</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Customer</TableCell>
              <TableCell>Vehicle</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Scheduled</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {jobs.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">No jobs assigned yet</TableCell></TableRow>
            ) : jobs.map((job) => (
              <TableRow key={job.bookingId}>
                <TableCell>{job.customerName || job.customerId}</TableCell>
                <TableCell>{job.vehicleLabel || job.vehicleId}</TableCell>
                <TableCell>{job.serviceType}</TableCell>
                <TableCell>{job.scheduledDate ? new Date(job.scheduledDate).toLocaleString() : '-'}</TableCell>
                <TableCell>{job.status}</TableCell>
                <TableCell>
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {job.status === 'CONFIRMED' && <Button size="small" variant="outlined" onClick={() => updateStatus(job, 'IN_PROGRESS')}>Start</Button>}
                    <Button size="small" variant="outlined" onClick={() => openNoteDialog(job)}>Add Note</Button>
                    {job.status === 'IN_PROGRESS' && <Button size="small" variant="contained" onClick={() => updateStatus(job, 'COMPLETED')}>Complete</Button>}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Technician Note</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}><TextField fullWidth multiline rows={4} label="Note" value={noteData.noteContent} onChange={(e) => setNoteData({ ...noteData, noteContent: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}><TextField select fullWidth label="Severity" value={noteData.severity || 'MEDIUM'} onChange={(e) => setNoteData({ ...noteData, severity: e.target.value })}><MenuItem value="LOW">Low</MenuItem><MenuItem value="MEDIUM">Medium</MenuItem><MenuItem value="HIGH">High</MenuItem><MenuItem value="CRITICAL">Critical</MenuItem></TextField></Grid>
          </Grid>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpenDialog(false)}>Cancel</Button><Button onClick={submitNote} variant="contained">Send Update</Button></DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default TechnicianJobsPage;
