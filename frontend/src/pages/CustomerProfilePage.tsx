import React from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const CustomerProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>My Profile</Typography>
      <Paper sx={{ p: 3 }}>
        <List>
          <ListItem><ListItemText primary="Name" secondary={user?.name || '-'} /></ListItem>
          <ListItem><ListItemText primary="Email" secondary={user?.email || '-'} /></ListItem>
          <ListItem><ListItemText primary="Phone" secondary={user?.phone || '-'} /></ListItem>
          <ListItem><ListItemText primary="Address" secondary={user?.address || '-'} /></ListItem>
          <ListItem><ListItemText primary="Role" secondary={user?.role || '-'} /></ListItem>
        </List>
      </Paper>
    </Box>
  );
};

export default CustomerProfilePage;
