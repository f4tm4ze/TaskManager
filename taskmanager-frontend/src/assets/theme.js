import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#3F8927', contrastText: '#FFFFFF' },
    secondary: { main: '#6FA75C', contrastText: '#FFFFFF' },
    warning: { main: '#E7B943' },
    background: { default: '#F4F7F2', paper: '#FFFFFF' },
    text: { primary: '#1E2A1F', secondary: '#5B6B5D' },
    success: { main: '#3F8927' },
    error: { main: '#C4432B' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Segoe UI", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { border: '1px solid #E3EBE0', boxShadow: '0 2px 10px rgba(63,137,39,0.05)' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiTableCell: {
      styleOverrides: { head: { fontWeight: 700, background: '#F4F7F2' } },
    },
    MuiAppBar: {
      styleOverrides: { root: { boxShadow: '0 1px 6px rgba(0,0,0,0.08)' } },
    },
  },
});

export default theme;
