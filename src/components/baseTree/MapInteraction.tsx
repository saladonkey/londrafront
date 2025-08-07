import { useThemeContext } from '@/themes/ThemeRegistry'
import { Box, Grid, useMediaQuery, useTheme } from '@mui/material'
import React, { ReactNode, useEffect, useRef, useState } from 'react'
import { MapInteractionCSS } from 'react-map-interaction'
import { IconoTooltip } from '../botones/IconoTooltip'
import html2canvas from 'html2canvas'
import { delay } from '@/utils'
import { Dot } from '../dot/Dot'
import { RegionalEstado } from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'

export type RegionalItem = {
  nombre: string
  estado: string
  color: string
  nombreCompleto: string
}

interface MapInteractionProps {
  children: ReactNode
  maxZoomScale: number
  mimZoomScale: number
  preload: boolean
  siglaOrganigrama: string
  maximizarPantalla: () => void
  pantallaCompleta: boolean
  opcionesToolbar?: boolean
  noDesplazarOrganigrama?: boolean
  gridRef?: React.RefObject<HTMLDivElement>
  focusInRef?: boolean
  actualizarVista?: () => void
  regionales?: Array<RegionalItem>
}

interface MapWithGridState {
  value: {
    scale: number
    translation: { x: number; y: number }
  }
}

function MapInteractionComponent({
  children,
  maxZoomScale,
  mimZoomScale,
  preload,
  siglaOrganigrama,
  maximizarPantalla,
  pantallaCompleta,
  opcionesToolbar = true,
  noDesplazarOrganigrama = false,
  gridRef,
  focusInRef,
  actualizarVista,
  regionales,
}: MapInteractionProps) {
  const [value, setValue] = useState<MapWithGridState['value']>({
    scale: 1,
    translation: { x: 0, y: 0 },
  })
  const { scale } = value

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { themeMode } = useThemeContext()

  const [preloadState, setPreload] = useState<boolean>(preload)
  const [mostrarBox, setMostrarBox] = useState(true)

  const handleMostrarBox = () => {
    setMostrarBox(!mostrarBox)
  }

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

  const handleDownloadImage = async () => {
    const valueActual = value
    resetTransform()
    await delay(500)
    const gridElement = containerRef.current
    setPreload(true)
    if (gridElement) {
      const canvas = await html2canvas(gridElement, {
        scale: 1,
        useCORS: true,
        allowTaint: true,
        logging: false,
        windowWidth: 1000,
        windowHeight: 100,
        backgroundColor: themeMode == 'light' ? '#EFEFEF' : '#37414C',
      })
      // ajustamos la calidad de descarga
      const quality = 1
      const dataURL = canvas.toDataURL('image/jpeg', quality)

      const link = document.createElement('a')
      link.href = dataURL
      link.download = `${siglaOrganigrama}-organigrama.jpg`
      link.click()
    }
    setValue(valueActual)
    await delay(1000)
    setPreload(false)
  }

  const containerRef = useRef<HTMLDivElement>(null)
  const containerRefPadre = useRef<HTMLDivElement>(null)

  const encontrarCentro = () => {
    if (!containerRef?.current) {
      return
    }

    const { width, height } = sizeGridContainer()

    setValue({
      translation: {
        x: width,
        y: height / 3,
      },
      scale: value.scale,
    })
  }

  const sizeGridContainer = () => {
    if (!containerRef.current || !containerRefPadre.current)
      return {
        width: 0,
        height: 0,
      }

    const gridContainer = containerRefPadre.current.getBoundingClientRect()
    const widthContainer = Number(gridContainer.width)
    const widthContenido = Number(
      containerRef.current.getBoundingClientRect().width
    )
    const heightContainer = Number(gridContainer.height)

    const width = -(widthContenido / 2) + widthContainer / 2

    return { width: width, height: heightContainer }
  }

  const estaEnElCentro = () => {
    if (!containerRef?.current) return false
    const { width } = sizeGridContainer()
    const x = value.translation.x
    return x >= width - 50 && x <= width + 50
  }

  useEffect(() => {
    const init = async () => {
      await delay(400)
      if (gridRef?.current) {
        encontrarCentro()
      }
    }
    init().then()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridRef])

  useEffect(() => {
    if (gridRef?.current) {
      encontrarCentro()
    }
    // eslint-disable-next-line
  }, [focusInRef, gridRef])

  useEffect(() => {
    if (xs || sm) {
      setMostrarBox(false)
    }
  }, [xs, sm])

  return (
    <Box ref={containerRefPadre} width={'100%'} height={'100%'}>
      {opcionesToolbar && (
        <>
          <Box
            justifyContent="flex-start"
            alignItems="flex-start"
            style={{
              position: 'absolute',
              zIndex: 1,
              marginLeft: '0.5rem',
              marginTop: '0.5rem',
            }}
          >
            <Grid
              container
              direction={'column'}
              style={{
                background: themeMode == 'light' ? '#EFEFEF' : '#37414C',
                borderRadius: '8px',
                border: `solid ${theme.palette.divider} 1px`,
              }}
            >
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'zoomInOrganigrama'}
                  titulo={'Acercar'}
                  color={'inherit'}
                  accion={() => {
                    zoomIn()
                  }}
                  desactivado={scale >= maxZoomScale || preload || preloadState}
                  icono={'add'}
                  fontSize="small"
                  name={'Acercar'}
                  placement="right"
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'zoomOutOrganigrama'}
                  titulo={'Alejar'}
                  color={'inherit'}
                  accion={() => {
                    zoomOut()
                  }}
                  desactivado={scale <= mimZoomScale || preload || preloadState}
                  fontSize="small"
                  icono={'remove'}
                  name={'Alejar'}
                  placement="right"
                />
              </Grid>

              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'resetTransFormOrganigrama'}
                  titulo={'Restablecer'}
                  color={'inherit'}
                  fontSize="small"
                  accion={() => {
                    resetTransform()
                  }}
                  desactivado={scale === 1 || preload || preloadState}
                  icono={'close'}
                  name={'Restablecer'}
                  placement="right"
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'descargarOrganigrama'}
                  titulo={`Descargar`}
                  color={'inherit'}
                  accion={() => {
                    handleDownloadImage().finally()
                  }}
                  desactivado={preload || preloadState}
                  icono={`download`}
                  fontSize="small"
                  name={`Descargar`}
                  placement="right"
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'maximizarPantalla'}
                  titulo={`${pantallaCompleta ? 'Minimizar' : 'Maximizar'}`}
                  color={'inherit'}
                  accion={() => {
                    maximizarPantalla()
                  }}
                  desactivado={preload}
                  icono={`${
                    pantallaCompleta ? 'close_fullscreen' : 'open_in_full'
                  }`}
                  fontSize="small"
                  name={`${pantallaCompleta ? 'Minimizar' : 'Maximizar'}`}
                  placement="right"
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'encontrarCentro'}
                  titulo={`Encontrar centro`}
                  color={'inherit'}
                  accion={() => {
                    encontrarCentro()
                  }}
                  desactivado={preload || estaEnElCentro()}
                  icono={`center_focus_strong`}
                  fontSize="small"
                  name={`Encontrar centro`}
                  placement="right"
                />
              </Grid>
              {actualizarVista && (
                <Grid item xs={2} sm={2} md={2}>
                  <IconoTooltip
                    id={'actualizarVista'}
                    titulo={'Actualizar vista'}
                    key={`actualizarVista`}
                    accion={() => {
                      actualizarVista()
                    }}
                    color={'inherit'}
                    desactivado={preload || preloadState}
                    icono={'refresh'}
                    name={'Actualizar lista de Organigrama'}
                    placement="right"
                  />
                </Grid>
              )}
            </Grid>
          </Box>
          {regionales && regionales.length > 0 && (
            <div>
              <Box
                justifyContent="flex-start"
                alignItems="flex-start"
                style={{
                  background: themeMode == 'light' ? '#EFEFEF' : '#37414C',
                  border: `solid ${theme.palette.divider} 1px`,
                  position: 'absolute',
                  zIndex: 1,
                  marginLeft: '3.5rem',
                  marginTop: '0.5rem',
                }}
              >
                <IconoTooltip
                  accion={() => {
                    handleMostrarBox()
                  }}
                  titulo={
                    mostrarBox ? 'Ocultar regionales' : 'Mostrar regionales'
                  }
                  icono={mostrarBox ? 'expand_less' : 'expand_more'}
                  name={'Boton de regionales'}
                  id={'mostrarBox'}
                  color="inherit"
                ></IconoTooltip>
              </Box>

              {mostrarBox && (
                <Box
                  justifyContent="flex-start"
                  alignItems="flex-start"
                  style={{
                    position: 'absolute',
                    zIndex: 1,
                    marginLeft: '3.5rem',
                    marginTop: '2.9rem',
                    border: `solid ${theme.palette.divider} 1px`,
                    maxHeight: '300px',
                    overflowY: 'auto',
                  }}
                >
                  <Grid
                    container
                    direction={'column'}
                    style={{
                      background: themeMode == 'light' ? '#EFEFEF' : '#37414C',
                      border: `solid ${theme.palette.divider} 1px`,
                      paddingTop: '8px',
                      paddingBottom: '8px',
                    }}
                  >
                    {regionales?.map((reg, regIndex) => {
                      const regionalDesactivada =
                        reg.estado === RegionalEstado.INACTIVO
                      return (
                        <Box
                          key={regIndex}
                          sx={{
                            textAlign: 'justify',
                            borderRadius: 2,
                            pt: 0.1,
                            pr: 1,
                            pl: 1,
                            pb: 0.1,
                            border: 0,
                            minWidth: '250px',
                            width: 'auto',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Box
                            component={'span'}
                            sx={{
                              overflow: 'hidden',
                              fontWeight: '600',
                              opacity: 1,
                            }}
                          >
                            <Dot
                              variant="regional"
                              label={reg.nombre}
                              mensajeTooltip={
                                regionalDesactivada
                                  ? 'Esta regional ha sido inactivada'
                                  : undefined
                              }
                              color={
                                regionalDesactivada
                                  ? theme.palette.text.disabled
                                  : reg.color
                              }
                              typographyProps={{
                                ...(reg.nombre.endsWith('...')
                                  ? {
                                      noWrap: true,
                                      title: reg.nombreCompleto,
                                      sx: { cursor: 'pointer' },
                                    }
                                  : {}),
                                ...{
                                  color: regionalDesactivada
                                    ? theme.palette.text.disabled
                                    : undefined,
                                },
                              }}
                            />
                          </Box>
                        </Box>
                      )
                    })}
                  </Grid>
                </Box>
              )}
            </div>
          )}
        </>
      )}
      <MapInteractionCSS
        value={value}
        onChange={(newValue: any) => setValue(newValue)}
        showControls={false}
        disableZoom={false}
        disablePan={noDesplazarOrganigrama}
        disableMapInteraction={true}
        minScale={mimZoomScale}
        maxScale={maxZoomScale}
        translationBounds={{ xMin: -9000, xMax: 9000, yMin: -9000, yMax: 9000 }}
      >
        <div ref={containerRef}>{children}</div>
      </MapInteractionCSS>
    </Box>
  )
}

export default MapInteractionComponent
