'use client'

import { ThemeProvider as MUIThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

const theme = createTheme({
  palette: {
    primary: {
      main: '#6B2C91', // Dark purple
    },
    secondary: {
      main: '#FFD700', // Yellow
    },
  },
  typography: {
    fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    // Apply Nunito to all typography variants
    h1: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    h2: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    h3: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    h4: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    h5: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    h6: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    body1: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    body2: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
    button: {
      fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
    },
  },
  components: {
    // Ensure all MUI components use Nunito
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
          fontOpticalSizing: 'auto',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
          fontOpticalSizing: 'auto',
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
          fontOpticalSizing: 'auto',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-nunito), "Nunito", sans-serif',
        },
      },
    },
  },
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <MUIThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MUIThemeProvider>
  )
}

