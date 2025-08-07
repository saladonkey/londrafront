import { createTheme } from '@mui/material'
import { grey } from '@mui/material/colors'
import { Inter } from 'next/font/google'

const font = Inter({
  subsets: ['latin'],
  style: ['normal'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#161C24',
      paper: '#212B36',
    },
    primary: {
      light: '#7CB2EE',
      dark: '#3B70C3',
      main: '#5291e3',
    },
    secondary: {
      light: '#F4F6F8',
      dark: '#C4CDD5',
      main: '#DFE3E8',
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
      black: '#161C24',
      white: '#D3D7DB',
    },
    grey: {
      ...grey,
      700: '#b0b8c4',
      800: '#21282f',
      900: '#161C24',
      A400: 'rgba(32, 101, 209, 0.16)',
      A700: '#058DEE55',
      A100: 'rgba(32, 101, 209, 0.4)',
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
          backgroundColor: '#151B23',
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
          backgroundColor: '#161C24',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: '#212B36',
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
            backgroundColor: '#212B36',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'unset',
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
    MuiStepConnector: {
      styleOverrides: {
        line: {
          borderColor: '#058DEE55',
        },
      },
    },
    MuiMobileStepper: {
      styleOverrides: {
        progress: {
          width: '100%',
          height: '4px',
          padding: 0,
          backgroundColor: 'none',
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
