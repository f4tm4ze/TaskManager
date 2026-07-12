import { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Stack,
  Autocomplete, Chip, MenuItem, CircularProgress, Typography, IconButton,
  useTheme
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';

const emptyForm = { title: '', description: '', priority: 'medium', due_date: '', user_ids: [] };

export default function TaskFormDialog({ open, onClose, onSubmit, employees, task }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const theme = useTheme();

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        due_date: task.due_date ? task.due_date.substring(0, 10) : '',
        user_ids: task.users?.map((u) => u.id) || [],
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [task, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required.';
    if (form.user_ids.length === 0) newErrors.user_ids = 'Assign at least one employee.';
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{
        color: '#000000',
        fontWeight: 700,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        pr: 2
      }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#111' }}>
          {task ? 'Edit Task' : 'Create New Task'}
        </Typography>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            '&:hover': {
              backgroundColor: theme.palette.action.hover
            }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Stack component="form" onSubmit={handleSubmit}>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            <TextField
              label="Task Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={!!errors.title}
              helperText={errors.title}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              multiline
              minRows={3}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Priority"
                select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                fullWidth
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
              </TextField>
              <DatePicker
                label="Due Date"
                value={form.due_date ? dayjs(form.due_date) : null}
                onChange={(v) => setForm({ ...form, due_date: v ? v.format('YYYY-MM-DD') : '' })}
                slotProps={{ textField: { fullWidth: true } }}
                sx={{ width: '100%' }}
              />
            </Stack>
            <Autocomplete
              multiple
              options={employees}
              getOptionLabel={(o) => o.name}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={employees.filter((e) => form.user_ids.includes(e.id))}
              onChange={(e, value) => setForm({ ...form, user_ids: value.map((v) => v.id) })}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip label={option.name} size="small" {...getTagProps({ index })} key={option.id} />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Assign Employees"
                  placeholder="Search employees..."
                  error={!!errors.user_ids}
                  helperText={errors.user_ids || 'Search and select one or more employees'}
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" color="primary" disabled={submitting}>
            {submitting ? <CircularProgress size={22} color="inherit" /> : task ? 'Save Changes' : 'Create Task'}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  );
}
