import React, { ReactNode, useEffect, useRef, useState } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { BORDER_RADIUS_TITULO, Constantes } from '@/config/Constantes'
import { IconoBoton } from '../botones/IconoBoton'
import { useRouter } from 'next/navigation'
import ProgresoLineal from '../progreso/ProgresoLineal'
import { AccionItem } from '@/types/hojaRutaTypes'
import { ListaAcciones } from './ListaAcciones'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { ListaAccionesAutomatico } from './ListaAccionesAutomatico'

type Props = {
  tituloPrincipal?: string
  tituloSecundario?: string | ReactNode
  mostrarSiempreTituloSecundario?: boolean
  flexDirectionColumn?: boolean
  flexWrap?: boolean
  minHeight?: string
  acciones?: AccionItem[]
  cantidadAccionesVisible?: number
  mostrarVolverAtras?: boolean
  loading?: boolean
  variant?: 'text' | 'error' | 'disabled'
  idAcciones?: string
  AccionesAutomatico?: boolean
}

export const TituloTabla: React.FC<Props> = ({
  tituloPrincipal,
  tituloSecundario,
  mostrarSiempreTituloSecundario,
  flexDirectionColumn,
  acciones,
  mostrarVolverAtras,
  loading,
  variant,
  cantidadAccionesVisible,
  flexWrap,
  minHeight = '65px',
  idAcciones,
  AccionesAutomatico,
}) => {
  const theme = useTheme()
  const router = useRouter()
  const variantTransparente = variant && variant === 'text'
  const variantError = variant && variant === 'error'
  const variantDisabled = variant && variant === 'disabled'

  const accionVolverAtras = () => router.back()
  const containerRef = useRef<HTMLDivElement>(null)
  const [canGoBack, setCanGoBack] = useState(false)

  useEffect(() => {
    setCanGoBack(window.history.length > 1)
  }, [])
  return (
    <>
      <Box
        position={'relative'}
        width={'100%'}
        marginBottom={0}
        overflow={'hidden'}
        sx={{
          border: `solid ${theme.palette.divider} ${variantTransparente ? '0px' : '1px'}`,
          borderBottom: 'unset',
          borderTopLeftRadius: BORDER_RADIUS_TITULO,
          borderTopRightRadius: BORDER_RADIUS_TITULO,
        }}
      >
        <Box
          position={'relative'}
          width={'100%'}
          height={'100%'}
          sx={{
            backgroundColor: variantTransparente
              ? theme.palette.background.default
              : theme.palette.mode === 'dark'
                ? theme.palette.background.paper
                : variantError
                  ? theme.palette.error.main
                  : variantDisabled
                    ? theme.palette.text.disabled
                    : theme.palette.primary.main,
            backgroundImage: variantTransparente
              ? undefined
              : `url(${Constantes.sitePath}/img/mask-banner-grayscale.png)`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center center',
            backgroundSize: 'cover',
            borderBottom: `solid ${
              theme.palette.mode === 'dark'
                ? theme.palette.divider
                : theme.palette.divider
            } 0px`,
          }}
        >
          <Box
            position={'relative'}
            bottom={0}
            left={0}
            width={'100%'}
            minHeight={minHeight}
            pt={'4px'}
            pb={'8px'}
            display={'flex'}
            flexWrap={flexWrap ? 'wrap' : {}}
            flexDirection={!flexWrap && flexDirectionColumn ? 'column' : 'row'}
            alignItems={'center'}
            ref={containerRef}
          >
            <Box width={flexDirectionColumn ? '100%' : {}} maxWidth={'100%'}>
              <Box
                display={'flex'}
                sx={{
                  color: variantTransparente
                    ? theme.palette.primary.main
                    : theme.palette.mode === 'dark'
                      ? variantError
                        ? theme.palette.error.main
                        : variantDisabled
                          ? theme.palette.text.disabled
                          : theme.palette.primary.main
                      : theme.palette.getContrastText(
                          theme.palette.primary.main
                        ),

                  pl: !canGoBack ? '28px' : undefined,
                }}
                overflow={'hidden'}
              >
                {mostrarVolverAtras && canGoBack && (
                  <Box display={'flex'}>
                    <IconoBoton
                      accion={accionVolverAtras}
                      descripcion="Haz click aquí para volver a la página anterior"
                      icono="arrow_back_ios"
                      id="boton-volver"
                      variante="icono"
                      iconoTooltipProps={{
                        color: 'inherit',
                        placement: 'top',
                        sx: {
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: variantTransparente
                            ? theme.palette.primary.main
                            : theme.palette.mode === 'dark'
                              ? variantError
                                ? theme.palette.error.main
                                : variantDisabled
                                  ? theme.palette.text.disabled
                                  : theme.palette.primary.main
                              : theme.palette.getContrastText(
                                  theme.palette.primary.main
                                ),
                        },
                      }}
                      texto={'Haz click aquí para volver a la página anterior'}
                    />
                  </Box>
                )}
                <Box
                  display={'flex'}
                  flexDirection={'column'}
                  overflow={'hidden'}
                  px={'12px'}
                  pl={mostrarVolverAtras ? '0px' : undefined}
                >
                  {tituloPrincipal && (
                    <Box
                      sx={{
                        cursor: mostrarVolverAtras ? 'pointer' : undefined,
                        maxWidth: '100%',
                      }}
                      onClick={
                        mostrarVolverAtras ? accionVolverAtras : undefined
                      }
                    >
                      <Box
                        sx={{
                          width: '100%',
                          whiteSpace: 'nowrap', // Evita el ajuste de línea
                          overflow: 'hidden', // Oculta el texto desbordado
                          textOverflow: 'ellipsis', // Muestra puntos suspensivos
                        }}
                      >
                        <TooltipCustom
                          mostrarTooltip={
                            mostrarVolverAtras === true && canGoBack
                          }
                          title={
                            'Haz click aquí para volver a la página anterior'
                          }
                        >
                          <Typography variant="h6" component={'span'}>
                            {tituloPrincipal}
                          </Typography>
                        </TooltipCustom>
                      </Box>
                    </Box>
                  )}
                  {tituloSecundario &&
                    (!flexDirectionColumn ||
                      mostrarSiempreTituloSecundario) && (
                      <Box
                        overflow={'hidden'}
                        width={'100%'}
                        sx={{
                          color: variantTransparente
                            ? theme.palette.text.primary
                            : theme.palette.grey[200],
                        }}
                        display={'flex'}
                      >
                        {typeof tituloSecundario === 'string' && (
                          <Typography
                            color={'inherit'}
                            noWrap
                            sx={{ maxWidth: '100%' }}
                          >
                            {tituloSecundario}
                          </Typography>
                        )}
                        {typeof tituloSecundario !== 'string' &&
                          tituloSecundario}
                      </Box>
                    )}
                </Box>
              </Box>
            </Box>

            {AccionesAutomatico && acciones && acciones?.length > 0 ? (
              <ListaAccionesAutomatico
                containerRef={containerRef}
                idAcciones={idAcciones}
                name="acciones-tabla"
                acciones={acciones || []}
                loading={loading}
                variant={variant === 'text' ? 'text' : 'standard'}
              />
            ) : (
              <Box
                id={idAcciones ? idAcciones : 'acciones-tabla'}
                ml={'auto'}
                pr={'12px'}
                marginTop={flexDirectionColumn ? '5px' : 0}
              >
                <ListaAcciones
                  name="acciones-tabla"
                  acciones={acciones || []}
                  cantidadAccionesVisible={cantidadAccionesVisible}
                  loading={loading}
                  variant={variant === 'text' ? 'text' : 'standard'}
                />
              </Box>
            )}
          </Box>
          <Box
            position={'absolute'}
            height={4}
            bottom={0}
            left={0}
            width={'100%'}
          >
            {loading && <ProgresoLineal />}
          </Box>
        </Box>
      </Box>
    </>
  )
}
