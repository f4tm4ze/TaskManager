import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, TextField, MenuItem, Button, Table, TableHead, TableRow,
  TableCell, TableBody, IconButton, Stack, InputAdornment, Chip, Tooltip,
  CircularProgress, TableContainer, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, TableSortLabel, useTheme, useMediaQuery, Fade,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import api from '../../assets/api';
import StatusChip from '../../components/common/StatusChip';
import PriorityChip from '../../components/common/PriorityChip';
import TaskFormDialog from './TaskFormDialog';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useSnackbar } from '../../context/SnackbarContext';

export default function AdminTasks() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const { notify } = useSnackbar();

  const loadEmployees = () => api.get('/users').then((res) => setEmployees(res.data));

  const loadTasks = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;
    params.sort_by = sortBy;
    params.sort_dir = sortDir;

    return api
      .get('/tasks', { params })
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadEmployees(); }, []);

  useEffect(() => {
    const timer = setTimeout(() => { loadTasks(); }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, priorityFilter, sortBy, sortDir]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const openCreate = () => { setEditingTask(null); setFormOpen(true); };
  const openEdit = (task) => { setEditingTask(task); setFormOpen(true); };

  const handleSubmit = async (form) => {
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, form);
        notify('Task updated successfully.');
      } else {
        await api.post('/tasks', form);
        notify('Task created successfully.');
      }
      setFormOpen(false);
      loadTasks();
    } catch (err) {
      notify(err.response?.data?.message || 'Something went wrong.', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/tasks/${deletingTask.id}`);
      notify('Task deleted successfully.');
      setDeletingTask(null);
      loadTasks();
    } catch {
      notify('Failed to delete task.', 'error');
    }
  };

  const sortableHeader = (field, label) => (
    <TableSortLabel
      active={sortBy === field}
      direction={sortBy === field ? sortDir : 'asc'}
      onClick={() => handleSort(field)}
    >
      {label}
    </TableSortLabel>
  );

  return (
    <Box sx={{
      p: { xs: 1.5, sm: 2, md: 3 },
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header Section - New Task button on right with proper sizing */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={{ xs: 2, sm: 1 }}
        sx={{ mb: { xs: 2, md: 3 } }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Task Management
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Create, manage, and track all tasks
          </Typography>
        </Box>

        {/* New Task Button - Properly sized and aligned to the right */}
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreate}
          size="small"
          sx={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
            minWidth: 'auto',
            px: { xs: 2, sm: 2.5 },
            py: { xs: 0.75, sm: 1 },
            fontSize: { xs: '0.813rem', sm: '0.875rem' },
            borderRadius: 1.5,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            '&:hover': {
              boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
            }
          }}
        >
          New Task
        </Button>
      </Stack>

      {/* Filter Section */}
      <Paper sx={{
        p: { xs: 1.5, sm: 2, md: 2.5 },
        mb: { xs: 2, md: 3 },
        backgroundColor: 'background.default',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
      }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 1.5, sm: 2 }}
        >
          <TextField
            placeholder="Search tasks by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
            size={isMobile ? 'small' : 'medium'}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
              sx: { borderRadius: 1.5 }
            }}
          />
          <TextField
            select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            size={isMobile ? 'small' : 'medium'}
            sx={{
              minWidth: { xs: '100%', md: 160 },
              '& .MuiInputBase-root': { borderRadius: 1.5 }
            }}
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="in_progress">In Progress</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </TextField>
          <TextField
            select
            label="Priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            size={isMobile ? 'small' : 'medium'}
            sx={{
              minWidth: { xs: '100%', md: 160 },
              '& .MuiInputBase-root': { borderRadius: 1.5 }
            }}
          >
            <MenuItem value="">All Priorities</MenuItem>
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
          </TextField>
        </Stack>
      </Paper>

      {/* Table Section */}
      <Paper sx={{
        flex: 1,
        overflow: 'hidden',
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        border: '1px solid',
        borderColor: 'divider',
      }}>
        <TableContainer sx={{ maxHeight: { xs: 400, sm: 500, md: 600 } }}>
          <Table stickyHeader size={isMobile ? 'small' : 'medium'}>
            <TableHead>
              <TableRow>
                <TableCell sx={{
                  fontWeight: 600,
                  backgroundColor: 'background.default',
                  py: { xs: 1.5, md: 2 },
                }}>
                  {sortableHeader('title', 'Title')}
                </TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  backgroundColor: 'background.default',
                  py: { xs: 1.5, md: 2 },
                }}>
                  Assigned
                </TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  backgroundColor: 'background.default',
                  py: { xs: 1.5, md: 2 },
                }}>
                  {sortableHeader('priority', 'Priority')}
                </TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  backgroundColor: 'background.default',
                  py: { xs: 1.5, md: 2 },
                }}>
                  {sortableHeader('due_date', 'Due Date')}
                </TableCell>
                <TableCell sx={{
                  fontWeight: 600,
                  backgroundColor: 'background.default',
                  py: { xs: 1.5, md: 2 },
                }}>
                  {sortableHeader('status', 'Status')}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontWeight: 600,
                    backgroundColor: 'background.default',
                    py: { xs: 1.5, md: 2 },
                    pr: { xs: 2, md: 3 },
                  }}
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: { xs: 6, md: 8 } }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              )}
              {!loading && tasks.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: { xs: 6, md: 8 } }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <SearchIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                      <Typography color="text.secondary" variant="body1">
                        No tasks found
                      </Typography>
                      <Typography variant="body2" color="text.disabled">
                        Try adjusting your filters
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
              {!loading && tasks.map((task) => (
                <TableRow
                  key={task.id}
                  hover
                  sx={{
                    '&:hover': { backgroundColor: 'action.hover' },
                    transition: 'background-color 0.2s',
                  }}
                >
                  <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      sx={{
                        fontSize: { xs: '0.875rem', md: '0.938rem' },
                        maxWidth: { xs: 120, sm: 200 },
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {task.title}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {task.users.slice(0, 2).map((u) => (
                        <Chip
                          key={u.id}
                          label={u.name}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.75rem' }}
                        />
                      ))}
                      {task.users.length > 2 && (
                        <Chip
                          label={`+${task.users.length - 2}`}
                          size="small"
                          sx={{ fontSize: '0.75rem' }}
                        />
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                    <PriorityChip priority={task.priority} />
                  </TableCell>
                  <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.813rem', md: '0.875rem' } }}>
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: { xs: 1.5, md: 2 } }}>
                    <StatusChip status={task.status} />
                  </TableCell>
                  <TableCell align="right" sx={{ py: { xs: 1.5, md: 2 }, pr: { xs: 2, md: 3 } }}>
                    <Stack direction="row" spacing={{ xs: 0.5, md: 1 }} justifyContent="flex-end">
                        <Tooltip title="View details" arrow>
                        <IconButton
                            size={isMobile ? 'small' : 'medium'}
                            onClick={() => setViewingTask(task)}
                            sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                        >
                            <VisibilityIcon fontSize={isMobile ? 'small' : 'medium'} />
                        </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit task" arrow>
                        <IconButton
                            size={isMobile ? 'small' : 'medium'}
                            onClick={() => openEdit(task)}
                            sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                        >
                            <EditIcon fontSize={isMobile ? 'small' : 'medium'} />
                        </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete task" arrow>
                        <IconButton
                            size={isMobile ? 'small' : 'medium'}
                            color="error"
                            onClick={() => setDeletingTask(task)}
                            sx={{ '&:hover': { backgroundColor: 'error.light' } }}
                        >
                            <DeleteIcon fontSize={isMobile ? 'small' : 'medium'} />
                        </IconButton>
                        </Tooltip>
                    </Stack>
                    </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Dialogs */}
      <TaskFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        employees={employees}
        task={editingTask}
      />

      <ConfirmDialog
        open={!!deletingTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleDelete}
      />

      <Dialog
        open={!!viewingTask}
        onClose={() => setViewingTask(null)}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Fade}
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        {viewingTask && (
          <>
            <DialogTitle sx={{
              fontWeight: 600,
              pb: 1,
              color: '#000000',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pr: 2
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#000000' }}>
                {viewingTask.title}
              </Typography>
              <IconButton
                onClick={() => setViewingTask(null)}
                size="small"
                sx={{
                  '&:hover': {
                    backgroundColor: 'action.hover'
                  }
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1}>
                  <StatusChip status={viewingTask.status} />
                  <PriorityChip priority={viewingTask.priority} />
                </Stack>

                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary' }}>
                    Description
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {viewingTask.description || 'No description provided.'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary' }}>
                    Due Date
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {viewingTask.due_date ? new Date(viewingTask.due_date).toLocaleDateString() : 'No due date'}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary' }}>
                    Assigned Employees
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {viewingTask.users.map((u) => (
                      <Chip
                        key={u.id}
                        label={`${u.name} (${u.email})`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.813rem' }}
                      />
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
