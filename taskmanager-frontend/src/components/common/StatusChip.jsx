import { Chip } from '@mui/material';

const config = {
  pending: { label: 'Pending', color: 'default' },
  in_progress: { label: 'In Progress', color: 'warning' },
  completed: { label: 'Completed', color: 'success' },
};

export default function StatusChip({ status, size = 'small' }) {
  const c = config[status] || config.pending;
  return <Chip label={c.label} color={c.color} size={size} variant={c.color === 'default' ? 'outlined' : 'filled'} />;
}
