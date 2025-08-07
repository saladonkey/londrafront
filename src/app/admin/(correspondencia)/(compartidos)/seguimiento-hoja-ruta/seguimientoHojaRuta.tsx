import {
  Grid,
  Box,
  useTheme,
  useMediaQuery,
  Typography,
  Collapse,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { itemSeguimientoHojaRuta } from '@/types/seguimientoHojaRutaType'
import { MapInteractionCSS } from 'react-map-interaction'
import dynamic from 'next/dynamic'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { delay } from '@/utils'
import { IconoBoton } from '@/components/botones/IconoBoton'

interface MapWithGridState {
  value: {
    scale: number
    translation: { x: number; y: number }
  }
}

const GraficoGit = dynamic(() => import('./grafico-git/GraficoGit'), {
  ssr: false,
})

export interface SeguimientoHojaRutaProps {
  asuntoHojaRuta: string
  bandeja?: boolean
  expand?: boolean
  verPanel?: boolean
  maxZoomScale?: number
  mimZoomScale?: number
  sizeButton?: string
  noDesplazarOrganigrama?: boolean
  itemSeleccionado: { idHojaRuta: string; color: string }
  accionCancelar: () => void
  datosSeguiminto: itemSeguimientoHojaRuta[]
  actualizarSeguimiento: () => void
  acccionReverce: () => void
  maximizarPantalla: () => void
  pantallaCompleta: boolean
  returnDetalle: (
    item: itemSeguimientoHojaRuta,
    colorSeleccinado: string
  ) => void
}

export const VistaSeguimientoHojaRuta = ({
  asuntoHojaRuta,
  datosSeguiminto,
  expand = false,
  maxZoomScale = 1.5,
  mimZoomScale = 0.2,
  sizeButton = '23px',
  noDesplazarOrganigrama = false,
  verPanel = false,
  returnDetalle,
  actualizarSeguimiento,
  acccionReverce,
  itemSeleccionado,
  maximizarPantalla,
  pantallaCompleta,
}: SeguimientoHojaRutaProps) => {
  const [reverse, setReverse] = useState<boolean>(false)
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [value, setValue] = useState<MapWithGridState['value']>(() => {
    const escalaInicial = 1
    return {
      scale: escalaInicial,
      translation: { x: 0, y: 0 },
    }
  })

  const [isVisible, setIsVisible] = useState(true)

  const toggleVisibility = () => {
    setIsVisible((prev) => !prev)
  }
  const [loading, setLoading] = useState<boolean>(false)

  const { scale } = value

  const zoomIn = () => {
    if (scale >= maxZoomScale) return
    setValue({
      ...value,
      scale: scale + 0.1,
    })
  }

  const zoomOut = () => {
    if (scale <= mimZoomScale) return
    setValue({
      ...value,
      scale: scale - 0.1,
    })
  }

  const resetTransform = () => {
    setValue({
      translation: { x: 0, y: 0 },
      scale: 1,
    })
  }

  const disableRestablecer =
    value.scale === 1 && value.translation.x === 0 && value.translation.y === 0
      ? true
      : false

  useEffect(() => {
    setIsVisible(xs ? false : true)
  }, [xs])

  return (
    <>
      <Grid
        container
        sx={{
          position: 'relative',
          display: 'flex',
          flex: '1',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            zIndex: 1,
            right: { xs: '10px', sm: '5px' },
            left: { xs: '10px', sm: '5px' },
            display: 'flex',
            flexDirection: xs ? 'column' : 'row',
            mt: '5px',
            alignItems: 'center',
          }}
        >
          {xs && !pantallaCompleta && (
            <Box
              sx={{
                position: 'relative',
                display: 'flex',
                borderRadius: '10px',
                backdropFilter: 'blur(8px)',
                width: '100%',
                zIndex: 1,
              }}
            >
              <Typography color={'primary'} sx={{ fontWeight: 480 }}>
                Asunto:
              </Typography>
              <Typography noWrap color={'primary'} sx={{ mx: '5px' }}>
                {asuntoHojaRuta}
              </Typography>
            </Box>
          )}

          {!xs && asuntoHojaRuta && (
            <Box
              sx={{
                zIndex: 1,
                width: 'calc(100% - 320px)',
                mt: '5px',
                display: 'flex',
                alignItems: 'center',
                borderRadius: '10px',
                backdropFilter: 'blur(8px)',
                gap: 1,
              }}
            >
              <Box flex="0 1 auto">
                <Typography color={'primary'} sx={{ fontWeight: 480 }}>
                  Asunto:
                </Typography>
              </Box>
              <Box flex="1 1 0%" overflow="hidden">
                <TooltipOverflow
                  title={asuntoHojaRuta}
                  cortarPalabra={false}
                  mostrarIcono={true}
                  sx={{ color: theme.palette.primary.dark }}
                  colorIcon={'primary'}
                  text={asuntoHojaRuta}
                />
              </Box>
            </Box>
          )}

          <Box display={'flex'} ml={'auto'} mt={xs ? 1 : 0}>
            <TooltipCustom title={isVisible ? 'ocultar' : 'mostrar'}>
              <IconoBoton
                id="ocultar-mostrar"
                accion={toggleVisibility}
                icono={
                  isVisible
                    ? 'arrow_forward_ios_outlined'
                    : 'arrow_back_ios_outlined'
                }
                descripcion={isVisible ? 'Ocultar' : 'Mostrar'}
                texto={isVisible ? 'Ocultar' : 'Mostrar'}
                variante="icono"
              />
            </TooltipCustom>

            <Collapse in={isVisible} orientation={'horizontal'}>
              <Box sx={{ display: 'flex' }}>
                <Box sx={{ ml: '5px', mr: '5px' }}>
                  <IconoTooltip
                    fontSize={'medium'}
                    titulo={'Actualizar'}
                    icono={'restart_alt'}
                    accion={() => {
                      actualizarSeguimiento()
                    }}
                    name={'actualizar'}
                    id={'actualizar'}
                    variant={'contained'}
                    sx={{ fontSize: sizeButton }}
                  />
                </Box>

                <Box sx={{ ml: '5px', mr: '5px' }}>
                  <IconoTooltip
                    fontSize={'medium'}
                    titulo={'Cambiar orden'}
                    icono={'swap_vert'}
                    accion={async () => {
                      setValue({ scale: 1, translation: { x: 1.2, y: 1.3 } })
                      acccionReverce()
                      setLoading(true)
                      setReverse(!reverse)
                      await delay(500)
                      setLoading(false)
                    }}
                    name={'vista'}
                    id={'vista'}
                    variant={'contained'}
                    sx={{ fontSize: sizeButton }}
                  />
                </Box>
                {!xs && (
                  <Box sx={{ ml: '5px' }}>
                    <IconoTooltip
                      id={'maximizarPantalla'}
                      titulo={`${pantallaCompleta ? 'Minimizar' : 'Maximizar'}`}
                      color={'inherit'}
                      accion={() => {
                        maximizarPantalla()
                      }}
                      icono={`${
                        pantallaCompleta ? 'close_fullscreen' : 'open_in_full'
                      }`}
                      fontSize={'medium'}
                      name={`${pantallaCompleta ? 'Minimizar' : 'Maximizar'}`}
                      variant={'contained'}
                      sx={{ fontSize: sizeButton }}
                    />
                  </Box>
                )}

                <Box sx={{ ml: '5px', mr: '5px' }}>
                  <IconoTooltip
                    fontSize={'medium'}
                    titulo={'Acercar'}
                    icono={'zoom_in'}
                    accion={() => {
                      zoomIn()
                    }}
                    name={'handleZoomIn'}
                    id={'handleZoomIn'}
                    variant={'contained'}
                    sx={{ fontSize: sizeButton }}
                  />
                </Box>
                <Box sx={{ ml: '5px', mr: '5px' }}>
                  <IconoTooltip
                    fontSize={'medium'}
                    titulo={'Alejar'}
                    icono={'zoom_out'}
                    accion={() => {
                      zoomOut()
                    }}
                    name={'handleZoomOut'}
                    id={'handleZoomOut'}
                    variant={'contained'}
                    sx={{ fontSize: sizeButton }}
                  />
                </Box>
                <Box
                  sx={{
                    ml: '5px',
                    bgcolor: disableRestablecer
                      ? theme.palette.divider
                      : theme.palette.primary.main,
                    borderRadius: '50%',
                  }}
                >
                  <IconoTooltip
                    fontSize={'medium'}
                    titulo={'Restablecer'}
                    desactivado={disableRestablecer}
                    icono={'search_off'}
                    accion={() => {
                      resetTransform()
                    }}
                    name={'handleZoomReset'}
                    id={'handleZoomReset'}
                    sx={{
                      fontSize: sizeButton,
                      color: disableRestablecer
                        ? theme.palette.text.disabled
                        : theme.palette.getContrastText(
                            theme.palette.primary.main
                          ),
                    }}
                  />
                </Box>
              </Box>
            </Collapse>
          </Box>
        </Box>
        <MapInteractionCSS
          value={value}
          onChange={(newValue: any) => setValue(newValue)}
          showControls={false}
          disableZoom={false}
          disablePan={noDesplazarOrganigrama}
          disableMapInteraction={true}
          minScale={mimZoomScale}
          maxScale={maxZoomScale}
          translationBounds={{
            xMin: -9000,
            xMax: 9000,
            yMin: -9000,
            yMax: 9000,
          }}
        >
          {!loading && (
            <GraficoGit
              datosSeguimiento={datosSeguiminto}
              hojasRutaExternas={undefined}
              expand={expand}
              reverse={reverse}
              verPanel={verPanel}
              returnDetalle={(item, colorSeleccinado) => {
                returnDetalle(item, colorSeleccinado)
              }}
              seleccionadoItem={itemSeleccionado}
            />
          )}
        </MapInteractionCSS>
      </Grid>
    </>
  )
}
