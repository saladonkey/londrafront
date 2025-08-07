'use client'
import { ThemeProvider } from '@mui/material/styles'
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { CssBaseline, useMediaQuery } from '@mui/material'
import { useDebouncedCallback } from 'use-debounce'
import { guardarCookie, leerCookie } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { darkOrange } from './dark-orange'
import { darkRed } from './dark-red'
import { darkTeal } from './dark-teal'
import { lightOrange } from './light-orange'
import { lightRed } from './light-red'
import { lightTeal } from './light-teal'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter'
import { lightTheme } from './light-theme'
import { darkTheme } from './dark-theme'
import { lightPurple } from './light-purple'
import { darkPurple } from './dark-purple'
import { lightGreen } from './light-green'
import { darkGreen } from './dark-green'

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'
const DEFAULT_THEME_COLOR = 'orange'

type ThemeMode = 'light' | 'dark'
type ThemeColor =
  | 'primary'
  | 'orange'
  | 'red'
  | 'green'
  | 'blue'
  | 'teal'
  | 'purple'

interface ThemeContextType {
  themeColor: ThemeColor
  themeMode: ThemeMode
  toggleTheme: () => void
  customColor: (color: string) => void
  setHtmlDataTheme: (theme: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType)
export const useThemeContext = () => useContext(ThemeContext)
export default function ThemeRegistry({ children }: { children: ReactNode }) {
  const isDarkOS = useMediaQuery(DARK_SCHEME_QUERY)

  const isMountRef = useRef(false)

  const [themeMode, setThemeMode] = useState<ThemeMode>(
    isDarkOS ? 'dark' : 'light'
  )

  const [themeColor, setThemeColor] = useState<ThemeColor>(DEFAULT_THEME_COLOR)

  const debounced = useDebouncedCallback(() => {
    isMountRef.current = true
  }, 500)

  const guardarModoOscuro = () => {
    setThemeMode('dark')
    guardarCookie('themeMode', 'dark')
    setHtmlDataTheme('dark')
    imprimir('🌙')
  }

  const guardarModoClaro = () => {
    setThemeMode('light')
    guardarCookie('themeMode', 'light')
    setHtmlDataTheme('light')
    imprimir('☀️')
  }

  const guardarModoAutomatico = () => {
    setThemeMode(isDarkOS ? 'dark' : 'light')
    guardarCookie('themeMode', isDarkOS ? 'dark' : 'light')
    setHtmlDataTheme(isDarkOS ? 'dark' : 'light')
    imprimir('isDarkOS: ', isDarkOS ? '🌙' : '☀️')
  }

  const guardarColor = (color: ThemeColor) => {
    setThemeColor(color)
    guardarCookie('themeColor', color)
    imprimir('Set color: ' + color)
  }

  const toggleTheme = () => {
    switch (themeMode) {
      case 'light':
        guardarModoOscuro()
        break
      case 'dark':
        guardarModoClaro()
        break
      default:
    }
  }

  const obtenerColor = () => {
    if (themeMode === 'dark') {
      switch (themeColor) {
        case 'primary':
          return darkTeal
        case 'orange':
          return darkOrange
        case 'teal':
          return darkTeal
        case 'red':
          return darkRed
        case 'purple':
          return darkPurple
        case 'green':
          return darkGreen
        default:
          return darkTheme
      }
    } else {
      switch (themeColor) {
        case 'primary':
          return lightTeal
        case 'orange':
          return lightOrange
        case 'teal':
          return lightTeal
        case 'red':
          return lightRed
        case 'purple':
          return lightPurple
        case 'green':
          return lightGreen
        default:
          return lightTheme
      }
    }
  }

  const setHtmlDataTheme = (theme: ThemeMode) => {
    document.documentElement.setAttribute('data-theme', theme)
  }

  useEffect(() => {
    const themeModeSaved = leerCookie('themeMode')
    imprimir('themeMode', themeModeSaved)

    if (!themeModeSaved) {
      guardarModoAutomatico()
      isMountRef.current = false
      return
    }

    switch (themeModeSaved) {
      case 'dark':
        guardarModoOscuro()
        break
      case 'light':
        guardarModoClaro()
        break
      default:
        guardarModoClaro()
        break
    }
    isMountRef.current = false
    const themeColorSaved: any = leerCookie('themeColor')
    imprimir('themeColor', themeColorSaved)
    if (!themeColorSaved) {
      guardarColor(DEFAULT_THEME_COLOR)
      return
    }
    guardarColor(themeColorSaved)
    return
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isMountRef.current) {
      guardarModoAutomatico()
    }
    debounced()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDarkOS])
  return (
    <ThemeContext.Provider
      value={{
        themeColor,
        themeMode,
        toggleTheme,
        customColor(color: any) {
          guardarColor(color)
        },
        setHtmlDataTheme,
      }}
    >
      <AppRouterCacheProvider>
        <ThemeProvider theme={obtenerColor()}>
          {/* CssBaseline kickstart an elegant, consistent, and simple baseline to build upon. */}
          <CssBaseline />
          {children}
        </ThemeProvider>
      </AppRouterCacheProvider>
    </ThemeContext.Provider>
  )
}
