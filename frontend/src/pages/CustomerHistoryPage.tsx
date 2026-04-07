import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText, Chip, LinearProgress, Stack } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { ServiceHistoryRecord, serviceHistoryAPI } from '../services/api';

const CustomerHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<ServiceHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user?.customerId) {
        setLoading(false);
        return;
      }
      try {
        const response = await serviceHistoryAPI.getByCustomer(user.customerId);
        const sorted = [...response.data].sort((a, b) => {
          const left = a.serviceDate ? new Date(a.serviceDate).getTime() : 0;
          const right = b.serviceDate ? new Date(b.serviceDate).getTime() : 0;
          return right - left;
        });
        setHistory(sorted);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.customerId]);

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>Service History</Typography>
      <Paper sx={{ p: 3 }}>
        <List>
          {history.length === 0 ? (
            <ListItem><ListItemText primary="No MongoDB service history yet" secondary="Completed services will be saved here when a technician finishes the job." /></ListItem>
          ) : history.map((item) => (
            <ListItem key={item.id || item.bookingId} divider alignItems="flex-start">
              <ListItemText
                primary={item.serviceType}
                secondary={
                  <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                    <span>{item.serviceDate ? new Date(item.serviceDate).toLocaleString() : 'Date not available'}</span>
                    <span>{item.technicianName ? `Technician: ${item.technicianName}` : 'Technician not recorded'}</span>
                    <span>{item.serviceOutcome || 'Service completed'}</span>
                    <span>{item.mileageAtService ? `Mileage: ${item.mileageAtService}` : 'Mileage not recorded'}</span>
                  </Stack>
                }
              />
              <Chip label="Saved in MongoDB" color="success" size="small" />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export default CustomerHistoryPage;
