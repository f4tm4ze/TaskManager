import { useEffect, useState } from 'react';
import {
  Box, Typography, Grid, Paper, Stack, Chip, Button, TextField, MenuItem,
  InputAdornment, CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogActions, Divider, Card, CardContent, CardActions, Avatar,
  Fade, Grow, Zoom, useTheme, alpha, List, ListItem, ListItemText,
  ListItemAvatar, AvatarGroup, Tooltip, Badge, IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckIcon from '@mui/icons-material/Check';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PersonIcon from '@mui/icons-material/Person';
import EventNoteIcon from '@mui/icons-material/EventNote';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ScheduleIcon from '@mui/icons-material/Schedule';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import api from '../../assets/api';
import StatusChip from '../../components/common/StatusChip';
import PriorityChip from '../../components/common/PriorityChip';
import { useSnackbar } from '../../context/SnackbarContext';
import { useAuth } from '../../context/AuthContext';

const nextStatus = { pending: 'in_progress', in_progress: 'completed' };
const actionLabel = { pending: 'Start Task', in_progress: 'Mark Complete' };
const actionIcon = { pending: <PlayArrowIcon fontSize="small" />, in_progress: <CheckIcon fontSize="small" /> };

const statusConfig = {
  pending: { label: 'Pending', color: '#8A8F87', icon: <AssignmentIcon />, bg: '#f5f5f5' },
  in_progress: { label: 'In Progress', color: '#E7B943', icon: <PlayArrowIcon />, bg: '#fef8e7' },
  completed: { label: 'Completed', color: '#3F8927', icon: <CheckIcon />, bg: '#e8f5e9' },
};

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewingTask, setViewingTask] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const { notify } = useSnackbar();
  const { user } = useAuth();
  const theme = useTheme();

  const loadTasks = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    return api.get('/my-tasks', { params })
      .then((res) => setTasks(res.data))
      .catch(() => notify('Failed to load tasks.', 'error'))
      .finally(() => setLoading(false));
  };

  const loadAllTasks = () => {
    return api.get('/my-tasks')
      .then((res) => setAllTasks(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    const timer = setTimeout(() => loadTasks(), 500);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  useEffect(() => {
    loadAllTasks();
  }, []);

  const advance = async (task) => {
    const status = nextStatus[task.status];
    if (!status) return;

    setActionLoading(task.id);
    try {
      await api.patch(`/tasks/${task.id}/status`, { status });
      notify(`Task marked as ${status.replace('_', ' ')}.`);
      await Promise.all([loadTasks(), loadAllTasks()]);
    } catch {
      notify('Failed to update task status.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const summary = {
    pending: allTasks.filter((t) => t.status === 'pending').length,
    in_progress: allTasks.filter((t) => t.status === 'in_progress').length,
    completed: allTasks.filter((t) => t.status === 'completed').length,
  };

  const getUpcomingDeadlines = () => {
    const now = new Date();
    const sevenDaysLater = new Date(now);
    sevenDaysLater.setDate(now.getDate() + 7);

    return allTasks
      .filter(t => t.due_date && t.status !== 'completed')
      .filter(t => {
        const dueDate = new Date(t.due_date);
        return dueDate >= now && dueDate <= sevenDaysLater;
      })
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 5);
  };

  const upcomingTasks = getUpcomingDeadlines();

  const getDaysUntil = (dueDate) => {
    const diff = new Date(dueDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <Box sx={{
      p: { xs: 2, sm: 3 },
      width: '100%',
      maxWidth: '100%',
      margin: 0,
      display: 'block',
      textAlign: 'left'
    }}>
      {/* Welcome Section */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          bgcolor: alpha(theme.palette.primary.main, 0.04),
          border: `1px solid ${alpha(theme.palette.primary.main, 0.08)}`,
          borderRadius: 2,
          width: '100%'
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
              Welcome back, {user?.name || 'Employee'} 👋
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Here's your task overview for today
            </Typography>
          </Box>
          <Chip
            icon={<TrendingUpIcon />}
            label={`${allTasks.length} Total Tasks`}
            color="primary"
            variant="outlined"
            size="small"
          />
        </Stack>
      </Paper>

      {/* Summary Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3, width: '100%', marginLeft: 0 }}>
        {[
          {
            label: 'Pending Tasks',
            value: summary.pending,
            color: statusConfig.pending.color,
            icon: statusConfig.pending.icon,
            description: 'Awaiting action'
          },
          {
            label: 'In Progress Tasks',
            value: summary.in_progress,
            color: statusConfig.in_progress.color,
            icon: statusConfig.in_progress.icon,
            description: 'Currently working on'
          },
          {
            label: 'Completed Tasks',
            value: summary.completed,
            color: statusConfig.completed.color,
            icon: statusConfig.completed.icon,
            description: 'Successfully finished'
          },
        ].map((c, index) => (
          <Grid item xs={12} sm={6} md={4} key={c.label}>
            <Grow in timeout={300 + index * 100}>
              <Paper sx={{
                p: 2.5,
                position: 'relative',
                borderLeft: `4px solid ${c.color}`,
                borderRadius: 2,
                transition: 'all 0.2s',
                '&:hover': {
                  boxShadow: theme.shadows[4],
                  transform: 'translateY(-2px)'
                }
              }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Box sx={{
                    bgcolor: alpha(c.color, 0.1),
                    color: c.color,
                    borderRadius: 1.5,
                    p: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 40,
                    minHeight: 40
                  }}>
                    {c.icon}
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: c.color, lineHeight: 1.2 }}>
                      {c.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {c.label}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {c.description}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grow>
          </Grid>
        ))}
      </Grid>

      {/* Filter Controls */}
      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2, width: '100%' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              placeholder="Search tasks by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              label="Filter by Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              fullWidth
              size="small"
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="in_progress">In Progress</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<DashboardIcon />}
              onClick={() => {
                setSearch('');
                setStatusFilter('');
              }}
              size="medium"
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Content */}
      <Grid container spacing={3} sx={{ width: '100%', marginLeft: 0 }}>
        {/* My Work */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  My Work
                </Typography>
                <Chip label={tasks.length} size="small" color="primary" />
              </Stack>
              {tasks.length > 0 && (
                <Typography variant="caption" color="text.secondary">
                  Showing {tasks.length} task{tasks.length !== 1 ? 's' : ''}
                </Typography>
              )}
            </Stack>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress size={40} />
              </Box>
            ) : (
              <Grid container spacing={2.5}>
                {tasks.map((task, index) => (
                  <Grid item xs={12} md={6} key={task.id}>
                    <Zoom in timeout={200 + index * 100}>
                      <Card sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 2,
                        transition: 'all 0.2s',
                        '&:hover': {
                          boxShadow: theme.shadows[4],
                        }
                      }}>
                        <CardContent sx={{ flexGrow: 1, pb: 1.5, pt: 2, px: 2 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} sx={{ mb: 1.5 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {task.title}
                            </Typography>
                            <StatusChip status={task.status} size="small" />
                          </Stack>

                          <Stack direction="row" spacing={0.5} sx={{ mb: 1.5, flexWrap: 'wrap', gap: 0.5 }}>
                            <PriorityChip priority={task.priority} size="small" />
                            {task.due_date && (
                              <Chip
                                icon={<EventNoteIcon sx={{ fontSize: 14 }} />}
                                label={new Date(task.due_date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric'
                                })}
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Stack>

                          {task.description && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 1.5,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                fontSize: '0.8125rem',
                                lineHeight: 1.5,
                              }}
                            >
                              {task.description}
                            </Typography>
                          )}

                          {task.users && task.users.length > 0 && (
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 24, height: 24, fontSize: '0.65rem' } }}>
                                {task.users.map((u) => (
                                  <Tooltip key={u.id} title={u.name}>
                                    <Avatar>{u.name.charAt(0)}</Avatar>
                                  </Tooltip>
                                ))}
                              </AvatarGroup>
                            </Stack>
                          )}
                        </CardContent>

                        <Divider />
                        <CardActions sx={{ p: 1.5, justifyContent: 'space-between' }}>
                          <Button
                            size="small"
                            startIcon={<VisibilityIcon fontSize="small" />}
                            onClick={() => setViewingTask(task)}
                            sx={{ textTransform: 'none' }}
                          >
                            Details
                          </Button>
                          {task.status !== 'completed' && (
                            <Button
                              variant="contained"
                              color={task.status === 'pending' ? 'warning' : 'success'}
                              size="small"
                              startIcon={actionIcon[task.status]}
                              onClick={() => advance(task)}
                              disabled={actionLoading === task.id}
                              sx={{ textTransform: 'none', minWidth: 100 }}
                            >
                              {actionLoading === task.id ? (
                                <CircularProgress size={18} color="inherit" />
                              ) : (
                                actionLabel[task.status]
                              )}
                            </Button>
                          )}
                        </CardActions>
                      </Card>
                    </Zoom>
                  </Grid>
                ))}
                {tasks.length === 0 && (
                  <Grid item xs={12}>
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                      <AssignmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                      <Typography variant="body1" color="text.secondary">
                        No tasks found
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        {search || statusFilter ? 'Try adjusting your filters' : 'You have no assigned tasks'}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            )}
          </Paper>
        </Grid>

        {/* Upcoming Deadlines */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2.5 }}>
              <ScheduleIcon color="primary" fontSize="small" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Upcoming Deadlines
              </Typography>
              {upcomingTasks.length > 0 && (
                <Chip label={upcomingTasks.length} size="small" color="primary" sx={{ ml: 'auto' }} />
              )}
            </Stack>

            {upcomingTasks.length === 0 ? (
              <Box sx={{ py: 5, textAlign: 'center' }}>
                <EventNoteIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1.5 }} />
                <Typography variant="body2" color="text.disabled" sx={{ mb: 0.5 }}>
                  No upcoming deadlines
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  All tasks are on track
                </Typography>
              </Box>
            ) : (
              <List sx={{ p: 0 }}>
                {upcomingTasks.map((task) => {
                  const daysUntil = getDaysUntil(task.due_date);
                  const isUrgent = daysUntil <= 2;

                  return (
                    <ListItem
                      key={task.id}
                      sx={{
                        px: 1.5,
                        py: 1.5,
                        mb: 1.5,
                        bgcolor: isUrgent ? alpha(theme.palette.warning.main, 0.06) : 'background.default',
                        borderRadius: 1.5,
                        border: `1px solid ${isUrgent ? alpha(theme.palette.warning.main, 0.15) : alpha(theme.palette.primary.main, 0.05)}`,
                        '&:hover': {
                          bgcolor: isUrgent ? alpha(theme.palette.warning.main, 0.1) : alpha(theme.palette.primary.main, 0.04),
                          cursor: 'pointer'
                        }
                      }}
                      onClick={() => setViewingTask(task)}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{
                          bgcolor: isUrgent ? alpha(theme.palette.warning.main, 0.15) : alpha(theme.palette.primary.main, 0.08),
                          color: isUrgent ? theme.palette.warning.main : theme.palette.primary.main,
                          width: 32,
                          height: 32
                        }}>
                          {isUrgent ? <WarningIcon fontSize="small" /> : <EventNoteIcon fontSize="small" />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.25 }}>
                            {task.title}
                          </Typography>
                        }
                        secondary={
                          <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" sx={{ gap: 0.5 }}>
                            <Chip
                              label={new Date(task.due_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                              })}
                              size="small"
                              variant="outlined"
                              sx={{ height: 20, fontSize: '0.65rem' }}
                            />
                            <Chip
                              label={daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`}
                              size="small"
                              color={isUrgent ? 'warning' : 'default'}
                              sx={{ height: 20, fontSize: '0.65rem' }}
                            />
                            <PriorityChip priority={task.priority} size="small" />
                          </Stack>
                        }
                      />
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Task Details Dialog */}
      <Dialog
        open={!!viewingTask}
        onClose={() => setViewingTask(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        {viewingTask && (
          <>
            <DialogTitle sx={{
              pb: 1,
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
                    backgroundColor: alpha(theme.palette.grey[500], 0.1)
                  }
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <StatusChip status={viewingTask.status} />
                  <PriorityChip priority={viewingTask.priority} />
                </Stack>

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Description
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {viewingTask.description || 'No description provided.'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Due Date
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {viewingTask.due_date ? new Date(viewingTask.due_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'No due date set'}
                  </Typography>
                  {viewingTask.due_date && (
                    <Chip
                      label={getDaysUntil(viewingTask.due_date) < 0 ? 'Overdue' :
                            getDaysUntil(viewingTask.due_date) === 0 ? 'Due Today' :
                            `${getDaysUntil(viewingTask.due_date)} days remaining`}
                      size="small"
                      color={getDaysUntil(viewingTask.due_date) < 0 ? 'error' :
                            getDaysUntil(viewingTask.due_date) <= 2 ? 'warning' :
                            'default'}
                      sx={{ mt: 1 }}
                    />
                  )}
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Team Members
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
                    {viewingTask.users && viewingTask.users.length > 0 ? (
                      viewingTask.users.map((u) => (
                        <Chip
                          key={u.id}
                          label={u.name}
                          size="small"
                          variant="outlined"
                          avatar={<Avatar sx={{ width: 20, height: 20, fontSize: '0.65rem' }}>
                            {u.name.charAt(0)}
                          </Avatar>}
                        />
                      ))
                    ) : (
                      <Typography variant="body2" color="text.disabled">
                        No other team members assigned
                      </Typography>
                    )}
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
