import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GroupsIcon from '@mui/icons-material/Groups';
import theme from './assets/theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SnackbarProvider } from './context/SnackbarContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/auth/Login';
import AdminOverview from './pages/admin/AdminOverview';
import AdminTasks from './pages/admin/AdminTasks';
import AdminEmployees from './pages/admin/AdminEmployees';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';

const adminNav = [
  { path: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/admin/tasks', label: 'Tasks', icon: <AssignmentIcon /> },
  { path: '/admin/employees', label: 'Employees', icon: <GroupsIcon /> },
];

const employeeNav = [
  { path: '/employee', label: 'My Work', icon: <AssignmentIcon /> },
];

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/employee'} replace />;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
      <AuthProvider>
        <SnackbarProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute role="admin" />}>
              <Route element={<AppLayout title="Admin Panel" navItems={adminNav} />}>
                <Route path="/admin" element={<AdminOverview />} />
                <Route path="/admin/tasks" element={<AdminTasks />} />
                <Route path="/admin/employees" element={<AdminEmployees />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute role="employee" />}>
              <Route element={<AppLayout title="Employee Portal" navItems={employeeNav} />}>
                <Route path="/employee" element={<EmployeeDashboard />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SnackbarProvider>
      </AuthProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
}
