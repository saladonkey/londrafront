import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import CssBaseline from '@mui/material/CssBaseline'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import Box from '@mui/material/Box'
import Slide from '@mui/material/Slide'
import { Button, Typography, useMediaQuery, useTheme } from '@mui/material'
import { backgroundBlur } from '@/utils/backgroundBlur'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'
import ThemeSwitcherButton from '../botones/ThemeSwitcherButton'

interface Props {
  window?: () => Window
  children: React.ReactElement
}

function HideOnScroll(props: Props) {
  const { children, window } = props
  const trigger = useScrollTrigger({
    target: window ? window() : undefined,
  })

  return (
    <Slide appear={false} direction="down" in={!trigger} timeout={500}>
      {children}
    </Slide>
  )
}

export default function HideNavBarLogin() {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <>
      <CssBaseline />
      <HideOnScroll>
        <AppBar
          position="fixed"
          sx={{
            ...backgroundBlur({
              color: theme.palette.background.default,
            }),
          }}
        >
          <Toolbar>
            <Box
              position={'relative'}
              overflow={'hidden'}
              width={xs ? '140px' : '200px'}
              minWidth={xs ? '140px' : '200px'}
              height={xs ? '35px' : '50px'}
            >
              <Image
                src={`${Constantes.sitePath}/logos/${theme.palette.mode === 'light' ? 'londra_light.png' : 'londra_dark.png'}`}
                alt={'Londra'}
                fill={true}
                sizes={'(max-width: 512px) 50vw, 50vw'}
                priority
              />
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <ThemeSwitcherButton color="secondary" />
            <Button
              id="ingresar-button"
              aria-haspopup="true"
              variant="contained"
              color={'secondary'}
              sx={{ borderRadius: 5, ml: 1 }}
              onClick={() => {
                window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
              }}
            >
              <Typography noWrap>Iniciar sesión</Typography>
            </Button>
          </Toolbar>
        </AppBar>
      </HideOnScroll>
      <Toolbar />
    </>
  )
}
