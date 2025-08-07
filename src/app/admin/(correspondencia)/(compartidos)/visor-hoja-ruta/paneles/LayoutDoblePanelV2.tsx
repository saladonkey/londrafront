import { Icono } from '@/components/Icono'
import { Skeleton, useTheme, useMediaQuery } from '@mui/material'
import { Box } from '@mui/system'
import { ReactNode, useEffect, useState } from 'react'
import { Pane } from 'split-pane-react'
import SplitPane from 'split-pane-react/esm/SplitPane'
import 'split-pane-react/esm/themes/default.css'

type LayoutProps = {
  panelPrincipal: ReactNode
  panelDerecho: ReactNode
  permitirDesplazamientoInicial?: boolean
  tituloModal?: string
  dimensionPanel?: number[]
  overflowPanelDerecho?: string
  borderDerecho?: boolean
  borderPrincipal?: boolean
  tipoPanel?: 'SOLICITUD' | 'HOJA_RUTA' // TODO - Refactorizar con un enum
  setPanelIzquierdoEsMenor?: (value: boolean) => void
}

export const LayoutDoblePanelV2 = ({
  panelPrincipal,
  panelDerecho,
  permitirDesplazamientoInicial = true,
  dimensionPanel = [60, 40],
  overflowPanelDerecho = 'hidden',
  tipoPanel = 'HOJA_RUTA',
  setPanelIzquierdoEsMenor,
}: LayoutProps) => {
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [sizes, setSizes] = useState(dimensionPanel)
  const [permitirDesplazamiento, setPermitirDesplazamiento] = useState(
    permitirDesplazamientoInicial
  )

  useEffect(() => {
    if (dimensionPanel.some((value) => value === 0)) {
      setPermitirDesplazamiento(false)
    } else {
      setPermitirDesplazamiento(true)
    }
    setSizes(dimensionPanel)
    actualizarPanelIzquierdo(dimensionPanel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dimensionPanel])

  // Declaramos useDebouncedCallback aquí en el cuerpo del componente
  const actualizarPanelIzquierdo = (nuevosTamanos: number[]) => {
    if (setPanelIzquierdoEsMenor) {
      let estado = false
      const nuevoEstado = nuevosTamanos[0] < 700

      estado = !!(nuevoEstado && panelDerecho)
      setPanelIzquierdoEsMenor(estado)
    }
  }

  const cambiarDimencion = (nuevosTamanos: number[]) => {
    setSizes(nuevosTamanos)
    actualizarPanelIzquierdo(nuevosTamanos)
  }

  return (
    <SplitPane
      allowResize={permitirDesplazamiento}
      sashRender={() =>
        permitirDesplazamiento && (
          <Box
            sx={{
              display: 'flex',
              opacity: 0,
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              width: '10px',
              transition: 'opacity .2s ease',
              cursor: 'col-resize',
              ':hover': { opacity: 1 },
              backgroundColor: theme.palette.primary.main,
            }}
          >
            <Box
              sx={{
                background: theme.palette.background.paper,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '10px',
                boxShadow: '0px 0px 7px rgba(0, 0, 0, 0.5)',
                alignItems: 'center',
              }}
            >
              <Icono sx={{ fontSize: '17px' }}>
                keyboard_double_arrow_left
              </Icono>
              <Icono sx={{ fontSize: '17px' }}>
                keyboard_double_arrow_right
              </Icono>
            </Box>
          </Box>
        )
      }
      split="vertical"
      sizes={sizes}
      onChange={cambiarDimencion}
    >
      <Pane minSize={'30%'}>
        {panelPrincipal && (
          <Box
            sx={{
              height: '100%',
              width: '100%',
              pr: xs || sm ? 0 : panelDerecho ? 0.3 : 0,
            }}
          >
            <Box
              sx={{
                height: '100%',
                width: '100%',
                overflow: 'auto',
                p: tipoPanel === 'SOLICITUD' ? 0 : 0.5,
              }}
            >
              {panelPrincipal}
            </Box>
          </Box>
        )}
      </Pane>
      <Pane minSize={'30%'}>
        <Box
          sx={{
            height: '100%',
            width: '100%',
            pl: xs || sm ? 0 : panelPrincipal ? 0.7 : 0,
          }}
        >
          {panelDerecho ? (
            <Box
              display={'flex'}
              flexDirection={'column'}
              flexGrow={2}
              overflow={overflowPanelDerecho}
              width={'100%'}
              height={'100%'}
            >
              <Box sx={{ height: '100%' }}>{panelDerecho}</Box>
            </Box>
          ) : (
            <Box ml={1} sx={{ display: 'flex', flexDirection: 'column' }}>
              <Skeleton variant="rectangular" height={'70px'} sx={{ mb: 4 }} />
              <Skeleton sx={{ p: 4 }} variant="rectangular" height={'500px'} />
            </Box>
          )}
        </Box>
      </Pane>
    </SplitPane>
  )
}
