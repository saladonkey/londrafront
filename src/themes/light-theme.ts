import { createTheme } from '@mui/material'
import { Inter } from 'next/font/google'
import { grey } from '@mui/material/colors'

const font = Inter({
  subsets: ['latin'],
  style: ['normal'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F0F2F5',
      paper: '#FFF',
    },
    primary: {
      light: '#76B0F1',
      dark: '#103996',
      main: '#2065D1',
    },
    secondary: {
      light: '#454F5B',
      dark: '#161C24',
      main: '#212B36',
    },
    success: {
      light: '#5BE49B',
      dark: '#007867',
      main: '#00a76f',
    },
    info: {
      light: '#68CDF9',
      dark: '#0351AB',
      main: '#078DEE',
    },
    warning: {
      light: '#FED680',
      dark: '#B66816',
      main: '#fda92d',
    },
    error: {
      light: '#FFAC82',
      dark: '#B71D18',
      main: '#FF5630',
    },
    common: {
      black: '#FFF',
      white: '#333D49',
    },
    grey: {
      ...grey,
      700: '#454F5B',
      800: '#fbfcfb',
      900: '#ffffff',
      A400: 'rgba(32, 101, 209, 0.16)',
      A700: '#2065D155',
      A100: 'rgba(32, 101, 209, 0.6)',
    },
  },
  typography: {
    fontFamily: font.style.fontFamily,
    fontSize: 13,
    body1: {
      fontSize: '14px',
    },
    body2: {
      fontSize: '13px',
    },
  },
  components: {
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        colorPrimary: {
          backgroundColor: '#FFF',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FBFBFB',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        margin: 'dense',
        size: 'small',
      },
    },
    MuiDialog: {
      defaultProps: {
        PaperProps: {
          sx: {
            backgroundColor: '#FFFFFF',
          },
        },
      },
    },
    MuiIcon: {
      styleOverrides: {
        fontSizeInherit: () => ({
          fontSize: 'inherit !important',
        }),
        fontSizeSmall: ({ theme }) => ({
          fontSize: `${theme.typography.pxToRem(20)} !important`,
        }),
        fontSizeLarge: ({ theme }) => ({
          fontSize: `${theme.typography.pxToRem(36)} !important`,
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#E2E2E2',
        },
      },
    },
    MuiStepConnector: {
      styleOverrides: {
        line: {
          borderColor: '#2065D155',
        },
      },
    },
    MuiMobileStepper: {
      styleOverrides: {
        progress: {
          width: '100%',
          height: '4px',
          padding: 0,
          backgroundColor: 'lightgrey',
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          fontSize: '12px',
        },
      },
    },
  },
})
