import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import { Add, Edit, Delete, Search, Build } from '@mui/icons-material';
import { SparePart, sparePartAPI } from '../services/api';

const emptyPart = (): SparePart => ({
  partName: '',
  partNumber: '',
  category: '',
  unitPrice: 0,
  stockQuantity: 0,
  reorderLevel: 0,
  supplierName: '',
});

const SpareParts: React.FC = () => {
  const [spareParts, setSpareParts] = useState<SparePart[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPart, setEditingPart] = useState<SparePart | null>(null);
  const [formData, setFormData] = useState<SparePart>(emptyPart());
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => { fetchSpareParts(); }, []);

  const fetchSpareParts = async () => {
    try {
      const response = await sparePartAPI.getAll();
      setSpareParts(response.data);
    } catch {
      setSnackbar({ open: true, message: 'Error fetching spare parts', severity: 'error' });
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchSpareParts();
      return;
    }
    try {
      const response = await sparePartAPI.search(searchTerm);
      setSpareParts(response.data);
    } catch {
      setSnackbar({ open: true, message: 'Error searching spare parts', severity: 'error' });
    }
  };

  const buildFormData = (part: SparePart) => {
    const data = new FormData();
    data.append('part', new Blob([JSON.stringify(part)], { type: 'application/json' }));
    return data;
  };

  const handleSubmit = async () => {
    try {
      if (editingPart?.partId) {
        await sparePartAPI.update(editingPart.partId, buildFormData(formData));
        setSnackbar({ open: true, message: 'Spare part updated successfully', severity: 'success' });
      } else {
        await sparePartAPI.create(buildFormData(formData));
        setSnackbar({ open: true, message: 'Spare part created successfully', severity: 'success' });
      }
      setOpenDialog(false);
      setEditingPart(null);
      setFormData(emptyPart());
      fetchSpareParts();
    } catch {
      setSnackbar({ open: true, message: 'Error saving spare part', severity: 'error' });
    }
  };

  const getStockStatus = (quantity: number, reorderLevel?: number) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'error' as const };
    if (quantity <= (reorderLevel || 0)) return { label: 'Low Stock', color: 'warning' as const };
    return { label: 'In Stock', color: 'success' as const };
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Spare Parts</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditingPart(null); setFormData(emptyPart()); setOpenDialog(true); }} sx={{ borderRadius: 2 }}>Add Spare Part</Button>
      </Box>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" gap={2} alignItems="center">
          <TextField placeholder="Search spare parts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} sx={{ flexGrow: 1 }} />
          <IconButton onClick={handleSearch} color="primary"><Search /></IconButton>
        </Box>
      </Paper>
      <TableContainer component={Paper}>
        <Table>
          <TableHead><TableRow><TableCell>Part Name</TableCell><TableCell>Part Number</TableCell><TableCell>Category</TableCell><TableCell>Price</TableCell><TableCell>Quantity</TableCell><TableCell>Stock Status</TableCell><TableCell>Supplier</TableCell><TableCell>Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {spareParts.map((part) => {
              const stockStatus = getStockStatus(part.stockQuantity, part.reorderLevel);
              return (
                <TableRow key={part.partId} hover>
                  <TableCell><Box display="flex" alignItems="center" gap={1}><Build color="action" /><Typography fontWeight="medium">{part.partName}</Typography></Box></TableCell>
                  <TableCell><Chip label={part.partNumber} variant="outlined" size="small" /></TableCell>
                  <TableCell>{part.category || '-'}</TableCell>
                  <TableCell>${part.unitPrice.toFixed(2)}</TableCell>
                  <TableCell>{part.stockQuantity}</TableCell>
                  <TableCell><Chip label={stockStatus.label} color={stockStatus.color} size="small" /></TableCell>
                  <TableCell>{part.supplierName || '-'}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => { setEditingPart(part); setFormData(part); setOpenDialog(true); }} color="primary"><Edit /></IconButton>
                    <IconButton onClick={() => part.partId && handleDelete(part.partId)} color="error"><Delete /></IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingPart ? 'Edit Spare Part' : 'Add New Spare Part'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Part Name" value={formData.partName} onChange={(e) => setFormData({ ...formData, partName: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Part Number" value={formData.partNumber} onChange={(e) => setFormData({ ...formData, partNumber: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Supplier" value={formData.supplierName} onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><TextField fullWidth label="Price" type="number" value={formData.unitPrice} onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><TextField fullWidth label="Quantity" type="number" value={formData.stockQuantity} onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><TextField fullWidth label="Reorder Level" type="number" value={formData.reorderLevel} onChange={(e) => setFormData({ ...formData, reorderLevel: Number(e.target.value) })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpenDialog(false)}>Cancel</Button><Button onClick={handleSubmit} variant="contained">{editingPart ? 'Update' : 'Create'}</Button></DialogActions>
      </Dialog>
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}><Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert></Snackbar>
    </Box>
  );

  async function handleDelete(id: number) {
    if (window.confirm('Are you sure you want to delete this spare part?')) {
      try {
        await sparePartAPI.delete(id);
        setSnackbar({ open: true, message: 'Spare part deleted successfully', severity: 'success' });
        fetchSpareParts();
      } catch {
        setSnackbar({ open: true, message: 'Error deleting spare part', severity: 'error' });
      }
    }
  }
};

export default SpareParts;
