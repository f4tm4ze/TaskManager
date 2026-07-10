import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  Avatar, Stack, CircularProgress, TableContainer, useTheme, useMediaQuery,
  Chip,
} from '@mui/material';
import api from '../../assets/api';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

export default function AdminEmployees() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEmployees = () => {
    setLoading(true);
    return api.get('/dashboard/employee-progress')
      .then((res) => {
        setEmployees(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const getStatus = (emp) => {
    const total = emp.total_tasks || 0;
    if (total === 0) return 'No Tasks';
    if (emp.in_progress_tasks > 0) return 'In Progress';
    if (emp.pending_tasks > 0) return 'Pending';
    if ((emp.completed_tasks || 0) === total) return 'Completed';
    return 'In Progress';
  };

  const getStatusColor = (status) => {
    const colors = {
      'Completed': '#3F8927',
      'In Progress': '#E7B943',
      'Pending': '#6FA75C',
      'No Tasks': '#9e9e9e',
    };
    return colors[status] || colors['No Tasks'];
  };

  const getStatusBgColor = (status) => {
    const colors = {
      'Completed': '#E8F5E9',
      'In Progress': '#FFF8E1',
      'Pending': '#F1F8E9',
      'No Tasks': '#F5F5F5',
    };
    return colors[status] || colors['No Tasks'];
  };

  return (
    <Box sx={{
      p: { xs: 1.5, sm: 2, md: 3 },
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#F8FAF5',
    }}>
      <Box sx={{ mb: { xs: 2, md: 3 } }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: '#1A2E1A' }}>
          Employees
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Manage and monitor employee task progress
        </Typography>
      </Box>

      <Paper sx={{
        flex: 1,
        overflow: 'hidden',
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        border: '1px solid',
        borderColor: '#E8F0E5',
      }}>
        <TableContainer sx={{ maxHeight: { xs: 400, sm: 500, md: 600 } }}>
          <Table stickyHeader size={isMobile ? 'small' : 'medium'}>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#F8FAF5' }}>
                <TableCell sx={{
                  fontWeight: 600,
                  color: '#1A2E1A',
                  backgroundColor: '#F8FAF5',
                  py: { xs: 1.5, md: 2 },
                }}>
                  Employee
                </TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  color: '#1A2E1A',
                  backgroundColor: '#F8FAF5',
                  py: { xs: 1.5, md: 2 },
                }}>
                  Assigned Tasks
                </TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  color: '#1A2E1A',
                  backgroundColor: '#F8FAF5',
                  py: { xs: 1.5, md: 2 },
                }}>
                  Status
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: { xs: 6, md: 8 } }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              )}
              {!loading && employees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: { xs: 6, md: 8 } }}>
                    <Typography color="text.secondary" variant="body1">
                      No employees found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {!loading && employees.map((emp) => {
                const status = getStatus(emp);
                const statusColor = getStatusColor(status);
                const statusBgColor = getStatusBgColor(status);
                const completed = emp.completed_tasks || 0;
                const total = emp.total_tasks || 0;

                return (
                  <TableRow
                    key={emp.id}
                    hover
                    sx={{
                      '&:hover': { backgroundColor: '#F5F9F2' },
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                      <Stack direction="row" alignItems="center" spacing={{ xs: 1, md: 1.5 }}>
                        <Avatar
                          sx={{
                            bgcolor: '#3F8927',
                            width: { xs: 32, sm: 36, md: 40 },
                            height: { xs: 32, sm: 36, md: 40 },
                            fontSize: { xs: 13, sm: 14, md: 16 },
                            boxShadow: '0 2px 8px rgba(63, 137, 39, 0.2)',
                          }}
                        >
                          {emp.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            sx={{ fontSize: { xs: '0.875rem', md: '0.938rem' }, color: '#1A2E1A' }}
                          >
                            {emp.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: { xs: 'none', sm: 'block' } }}
                          >
                            {emp.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                      <Stack spacing={0.5}>
                        <Typography variant="body2" fontWeight={500} color="#1A2E1A">
                          {completed}/{total} tasks
                        </Typography>
                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                          {completed > 0 && (
                            <Typography variant="caption" sx={{ color: '#3F8927', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <CheckCircleIcon sx={{ fontSize: 12 }} />
                              {completed}
                            </Typography>
                          )}
                          {emp.in_progress_tasks > 0 && (
                            <Typography variant="caption" sx={{ color: '#E7B943', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <AutorenewIcon sx={{ fontSize: 12 }} />
                              {emp.in_progress_tasks}
                            </Typography>
                          )}
                          {emp.pending_tasks > 0 && (
                            <Typography variant="caption" sx={{ color: '#6FA75C', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <HourglassEmptyIcon sx={{ fontSize: 12 }} />
                              {emp.pending_tasks}
                            </Typography>
                          )}
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                      <Chip
                        label={status}
                        size="small"
                        sx={{
                          bgcolor: statusBgColor,
                          color: statusColor,
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          borderRadius: 2,
                          border: `1px solid ${statusColor}30`,
                          '& .MuiChip-label': {
                            px: 1.5,
                          }
                        }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
