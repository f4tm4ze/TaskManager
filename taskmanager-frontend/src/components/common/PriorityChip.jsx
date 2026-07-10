import { Chip } from '@mui/material';

const config = {
  low: { label: 'Low', color: 'success' },
  medium: { label: 'Medium', color: 'warning' },
  high: { label: 'High', color: 'error' },
};

export default function PriorityChip({ priority, size = 'small' }) {
  const c = config[priority] || config.medium;
  return <Chip label={c.label} color={c.color} size={size} variant="outlined" />;
}
