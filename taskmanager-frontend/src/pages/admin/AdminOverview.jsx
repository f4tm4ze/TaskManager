import { useEffect, useState } from 'react';
import {
  Box, Paper, Typography, Stack, Avatar, CircularProgress,
  useTheme, useMediaQuery, Link as MuiLink, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, MenuItem,
  TextField, InputAdornment, TableSortLabel,
} from '@mui/material';
import { Link } from 'react-router-dom';
import AssignmentIcon from '@mui/icons-material/Assignment';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import GroupsIcon from '@mui/icons-material/Groups';
import FilterListIcon from '@mui/icons-material/FilterList';
import RefreshIcon from '@mui/icons-material/Refresh';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SummaryCard from '../../components/common/SummaryCard';
import api from '../../assets/api';

export default function AdminOverview() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [summary, setSummary] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [filteredProgress, setFilteredProgress] = useState([]);

  const loadData = () => {
    setLoading(true);
    return Promise.all([
      api.get('/dashboard/summary'),
      api.get('/dashboard/employee-progress'),
    ])
      .then(([s, p]) => {
        setSummary(s.data);
        setProgress(p.data);
        setFilteredProgress(p.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let result = [...progress];

    if (filterEmployee !== 'all') {
      result = result.filter(emp => emp.id === parseInt(filterEmployee));
    }

    if (filterPeriod !== 'all') {
      if (filterPeriod === 'high') {
        result = result.filter(emp => emp.total_tasks > 5);
      } else if (filterPeriod === 'medium') {
        result = result.filter(emp => emp.total_tasks >= 2 && emp.total_tasks <= 5);
      } else if (filterPeriod === 'low') {
        result = result.filter(emp => emp.total_tasks < 2);
      }
    }

    result.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'tasks':
          aVal = a.total_tasks;
          bVal = b.total_tasks;
          break;
        case 'status':
          aVal = getStatus(a);
          bVal = getStatus(b);
          break;
        default:
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
      }

      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredProgress(result);
  }, [progress, filterEmployee, filterPeriod, sortBy, sortDir]);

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
      'Overdue': '#d32f2f',
      'No Tasks': '#9e9e9e',
    };
    return colors[status] || colors['No Tasks'];
  };

  const getStatusBgColor = (status) => {
    const colors = {
      'Completed': '#E8F5E9',
      'In Progress': '#FFF8E1',
      'Pending': '#F1F8E9',
      'Overdue': '#FFEBEE',
      'No Tasks': '#F5F5F5',
    };
    return colors[status] || colors['No Tasks'];
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const formatDate = () => {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        flexDirection: 'column',
        gap: 2,
      }}>
        <CircularProgress size={48} />
        <Typography color="text.secondary" variant="body2">
          Loading dashboard...
        </Typography>
      </Box>
    );
  }

  const cards = [
    {
      label: 'Total Tasks',
      value: summary.total_tasks,
      icon: <AssignmentIcon />,
      color: '#3F8927',
      link: '/admin/tasks',
    },
    {
      label: 'Pending',
      value: summary.pending,
      icon: <HourglassEmptyIcon />,
      color: '#6FA75C',
      link: '/admin/tasks?status=pending',
    },
    {
      label: 'In Progress',
      value: summary.in_progress,
      icon: <AutorenewIcon />,
      color: '#E7B943',
      link: '/admin/tasks?status=in_progress',
    },
    {
      label: 'Completed',
      value: summary.completed,
      icon: <CheckCircleIcon />,
      color: '#3F8927',
      link: '/admin/tasks?status=completed',
    },
    {
      label: 'Total Employees',
      value: summary.total_employees,
      icon: <GroupsIcon />,
      color: '#6FA75C',
      link: '/admin/employees',
    },
  ];

  return (
    <Box sx={{
      p: { xs: 1.5, sm: 2, md: 3 },
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#F8FAF5',
      overflowX: 'hidden',
    }}>
      <Box sx={{ mb: { xs: 2, md: 3.5 } }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: '#1A2E1A' }}>
          Admin Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Overview of tasks and employee performance
        </Typography>
      </Box>

      <Box sx={{ mb: { xs: 2.5, md: 3.5 } }}>
        <Box sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px',
          mb: '24px',
        }}>
          {cards.slice(0, 3).map((c) => (
            <Box
              key={c.label}
              sx={{
                flex: {
                  xs: '1 1 100%',
                  sm: '1 1 calc(50% - 12px)',
                  md: '1 1 calc(33.333% - 16px)'
                },
                minWidth: {
                  xs: '100%',
                  sm: 'calc(50% - 12px)',
                  md: 'calc(33.333% - 16px)'
                },
                maxWidth: {
                  xs: '100%',
                  sm: 'calc(50% - 12px)',
                  md: 'calc(33.333% - 16px)'
                },
              }}
            >
              <MuiLink
                component={Link}
                to={c.link}
                underline="none"
                sx={{ display: 'block', height: '100%' }}
              >
                <SummaryCard {...c} />
              </MuiLink>
            </Box>
          ))}
        </Box>

        <Box sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px',
          justifyContent: 'center',
        }}>
          {cards.slice(3, 5).map((c) => (
            <Box
              key={c.label}
              sx={{
                flex: {
                  xs: '1 1 100%',
                  sm: '1 1 calc(50% - 12px)',
                  md: '1 1 calc(33.333% - 16px)'
                },
                minWidth: {
                  xs: '100%',
                  sm: 'calc(50% - 12px)',
                  md: 'calc(33.333% - 16px)'
                },
                maxWidth: {
                  xs: '100%',
                  sm: 'calc(50% - 12px)',
                  md: 'calc(33.333% - 16px)'
                },
              }}
            >
              <MuiLink
                component={Link}
                to={c.link}
                underline="none"
                sx={{ display: 'block', height: '100%' }}
              >
                <SummaryCard {...c} />
              </MuiLink>
            </Box>
          ))}
        </Box>
      </Box>

      <Paper sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: '#E8F0E5',
        boxShadow: '0 4px 20px rgba(63, 137, 39, 0.08)',
        overflow: 'hidden',
        flex: 1,
        backgroundColor: '#FFFFFF',
        width: '100%',
      }}>
        <Box sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          borderBottom: '1px solid',
          borderColor: '#E8F0E5',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: { xs: 2, sm: 0 },
          backgroundColor: '#FAFCF8',
        }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1A2E1A' }}>
              Employee Task Progress
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              {filteredProgress.length} employees • Last updated: {formatDate()}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <TextField
              select
              size="small"
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
              sx={{
                minWidth: 140,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: '#FFFFFF',
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterListIcon fontSize="small" sx={{ color: '#6FA75C' }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">All Employees</MenuItem>
              {progress.map(emp => (
                <MenuItem key={emp.id} value={emp.id}>{emp.name}</MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              sx={{
                minWidth: 140,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: '#FFFFFF',
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AssessmentIcon fontSize="small" sx={{ color: '#6FA75C' }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">All Time</MenuItem>
              <MenuItem value="high">High Activity (5+)</MenuItem>
              <MenuItem value="medium">Medium Activity (2-5)</MenuItem>
              <MenuItem value="low">Low Activity (0-1)</MenuItem>
            </TextField>

            <RefreshIcon
              onClick={loadData}
              sx={{
                fontSize: 20,
                color: '#3F8927',
                cursor: 'pointer',
                '&:hover': {
                  color: '#2E6B1E',
                  transform: 'rotate(180deg)',
                  transition: 'transform 0.6s ease',
                }
              }}
            />
          </Stack>
        </Box>

        <TableContainer sx={{
          overflowX: 'auto',
          '&::-webkit-scrollbar': {
            width: 8,
            height: 8,
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#C5DCC0',
            borderRadius: 4,
          },
        }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#F8FAF5' }}>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    color: '#1A2E1A',
                    py: 2,
                    px: { xs: 1.5, md: 2.5 },
                    borderBottom: '2px solid #E8F0E5',
                    minWidth: 200,
                  }}
                >
                  <TableSortLabel
                    active={sortBy === 'name'}
                    direction={sortBy === 'name' ? sortDir : 'asc'}
                    onClick={() => handleSort('name')}
                    sx={{ fontWeight: 600 }}
                  >
                    Employee
                  </TableSortLabel>
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    color: '#1A2E1A',
                    py: 2,
                    px: { xs: 1.5, md: 2.5 },
                    borderBottom: '2px solid #E8F0E5',
                    minWidth: 200,
                  }}
                >
                  <TableSortLabel
                    active={sortBy === 'tasks'}
                    direction={sortBy === 'tasks' ? sortDir : 'asc'}
                    onClick={() => handleSort('tasks')}
                    sx={{ fontWeight: 600 }}
                  >
                    Assigned Tasks
                  </TableSortLabel>
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    color: '#1A2E1A',
                    py: 2,
                    px: { xs: 1.5, md: 2.5 },
                    borderBottom: '2px solid #E8F0E5',
                    minWidth: 130,
                  }}
                >
                  <TableSortLabel
                    active={sortBy === 'status'}
                    direction={sortBy === 'status' ? sortDir : 'asc'}
                    onClick={() => handleSort('status')}
                    sx={{ fontWeight: 600 }}
                  >
                    Status
                  </TableSortLabel>
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    color: '#1A2E1A',
                    py: 2,
                    px: { xs: 1.5, md: 2.5 },
                    borderBottom: '2px solid #E8F0E5',
                    minWidth: 130,
                    display: { xs: 'none', md: 'table-cell' },
                  }}
                >
                  Last Updated
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredProgress.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <Typography color="text.secondary" variant="body1">
                        No employees found matching the filters
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
              {filteredProgress.map((emp, index) => {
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
                      transition: 'background-color 0.2s ease',
                      '&:hover': {
                        backgroundColor: '#F5F9F2',
                      },
                      animation: `fadeIn 0.3s ease ${index * 0.05}s both`,
                    }}
                  >
                    <TableCell sx={{ py: 2, px: { xs: 1.5, md: 2.5 } }}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Avatar
                          sx={{
                            width: { xs: 36, sm: 40, md: 44 },
                            height: { xs: 36, sm: 40, md: 44 },
                            bgcolor: '#3F8927',
                            fontSize: { xs: 14, sm: 16, md: 18 },
                            fontWeight: 600,
                            boxShadow: '0 2px 8px rgba(63, 137, 39, 0.2)',
                          }}
                        >
                          {emp.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600} color="#1A2E1A">
                            {emp.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {emp.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: { xs: 1.5, md: 2.5 } }}>
                      <Stack spacing={0.75}>
                        <Typography variant="body2" fontWeight={600} color="#1A2E1A">
                          {completed}/{total} tasks
                        </Typography>
                        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                          {completed > 0 && (
                            <Typography variant="caption" sx={{ color: '#3F8927', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <CheckCircleIcon sx={{ fontSize: 14 }} />
                              {completed} completed
                            </Typography>
                          )}
                          {emp.in_progress_tasks > 0 && (
                            <Typography variant="caption" sx={{ color: '#E7B943', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <AutorenewIcon sx={{ fontSize: 14 }} />
                              {emp.in_progress_tasks} in progress
                            </Typography>
                          )}
                          {emp.pending_tasks > 0 && (
                            <Typography variant="caption" sx={{ color: '#6FA75C', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <HourglassEmptyIcon sx={{ fontSize: 14 }} />
                              {emp.pending_tasks} pending
                            </Typography>
                          )}
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: { xs: 1.5, md: 2.5 } }}>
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
                    <TableCell
                      sx={{
                        py: 2,
                        px: { xs: 1.5, md: 2.5 },
                        display: { xs: 'none', md: 'table-cell' },
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {formatDate()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{
          p: { xs: 1.5, sm: 2, md: 2.5 },
          borderTop: '1px solid',
          borderColor: '#E8F0E5',
          backgroundColor: '#FAFCF8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}>
          <Typography variant="caption" color="text.secondary">
            Showing {filteredProgress.length} of {progress.length} employees
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Last updated: {formatDate()}
          </Typography>
        </Box>
      </Paper>

      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </Box>
  );
}
