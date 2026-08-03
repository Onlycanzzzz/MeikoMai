import { createTheme } from '@mui/material/styles';

const colors = {
  white: '#FFFFFF',
  blue01: '#E6F7FF',
  blue02: '#91D5FF',
  blue03: '#2B7BE4',
  blue04: '#0A3A6B',
  blue05: '#001B3D',
};

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: colors.blue03,
      light: colors.blue02,
      dark: colors.blue04,
      contrastText: colors.white,
    },
    secondary: {
      main: colors.blue05,
      light: colors.blue01,
      contrastText: colors.white,
    },
    background: {
      default: colors.blue01,
      paper: colors.white,
    },
    text: {
      primary: colors.blue05,
      secondary: colors.blue04,
    },
  },
  typography: {
    fontFamily: '"M PLUS Rounded", "Roboto", "HarmonyOS Sans", sans-serif',
    button: {
      textTransform: 'none',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '48px',
          minHeight: '48px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '20px',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: colors.blue05,
        },
      },
    },
  },
  shape: {
    borderRadius: 20,
  },
});

export default theme;