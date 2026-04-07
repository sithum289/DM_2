import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleBasedRedirect from './components/RoleBasedRedirect';
import AppLayout from './components/Layout/AppLayout';
import CustomerLayout from './components/Layout/CustomerLayout';
import TechnicianLayout from './components/Layout/TechnicianLayout';
import Dashboard from './pages/Dashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import TechnicianDashboard from './pages/TechnicianDashboard';
import TechnicianJobsPage from './pages/TechnicianJobsPage';
import CustomerVehiclesPage from './pages/CustomerVehiclesPage';
import CustomerBookingsPage from './pages/CustomerBookingsPage';
import CustomerHistoryPage from './pages/CustomerHistoryPage';
import CustomerComplaintsPage from './pages/CustomerComplaintsPage';
import CustomerProfilePage from './pages/CustomerProfilePage';
import AdminComplaintsPage from './pages/AdminComplaintsPage';
import Customers from './pages/Customers';
import Vehicles from './pages/Vehicles';
import Bookings from './pages/Bookings';
import SpareParts from './pages/SpareParts';
import UserManagement from './pages/UserManagement';
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2', dark: '#115293', light: '#42a5f5' },
    secondary: { main: '#dc004e' },
    background: { default: '#f5f5f5', paper: '#ffffff' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/" element={<RoleBasedRedirect />} />

            <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><Customers /></AppLayout></ProtectedRoute>} />
            <Route path="/vehicles" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><Vehicles /></AppLayout></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><Bookings /></AppLayout></ProtectedRoute>} />
            <Route path="/spare-parts" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><SpareParts /></AppLayout></ProtectedRoute>} />
            <Route path="/admin/complaints" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><AdminComplaintsPage /></AppLayout></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AppLayout><UserManagement /></AppLayout></ProtectedRoute>} />

            <Route path="/customer" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><CustomerLayout><CustomerDashboard /></CustomerLayout></ProtectedRoute>} />
            <Route path="/customer/vehicles" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><CustomerLayout><CustomerVehiclesPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/customer/bookings" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><CustomerLayout><CustomerBookingsPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/customer/history" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><CustomerLayout><CustomerHistoryPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/customer/complaints" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><CustomerLayout><CustomerComplaintsPage /></CustomerLayout></ProtectedRoute>} />
            <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><CustomerLayout><CustomerProfilePage /></CustomerLayout></ProtectedRoute>} />

            <Route path="/technician" element={<ProtectedRoute allowedRoles={['TECHNICIAN']}><TechnicianLayout><TechnicianDashboard /></TechnicianLayout></ProtectedRoute>} />
            <Route path="/technician/schedule" element={<ProtectedRoute allowedRoles={['TECHNICIAN']}><TechnicianLayout><TechnicianDashboard /></TechnicianLayout></ProtectedRoute>} />
            <Route path="/technician/jobs" element={<ProtectedRoute allowedRoles={['TECHNICIAN']}><TechnicianLayout><TechnicianJobsPage /></TechnicianLayout></ProtectedRoute>} />
            <Route path="/technician/vehicles" element={<ProtectedRoute allowedRoles={['TECHNICIAN']}><TechnicianLayout><Vehicles /></TechnicianLayout></ProtectedRoute>} />
            <Route path="/technician/customers" element={<ProtectedRoute allowedRoles={['TECHNICIAN']}><TechnicianLayout><Customers /></TechnicianLayout></ProtectedRoute>} />
            <Route path="/technician/parts" element={<ProtectedRoute allowedRoles={['TECHNICIAN']}><TechnicianLayout><SpareParts /></TechnicianLayout></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
