import { BotonAcciones } from '@/components/botones/BotonAcciones'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { AccionItem, ParamClasificacion } from '@/types/hojaRutaTypes'
import { DocumentoType } from '../../(funcionario)/documentos/types/documentosTypes'
import ReactCardFlip from 'react-card-flip'
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  IconButton,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import { useState } from 'react'
import { InfoOutlined } from '@mui/icons-material'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { formatearFecha } from '@/utils/fechas'
import { SelectorEstados } from '@/components/estados/SelectorEstado'

type Props = {
  data: DocumentoType
  accionSeleccionar?: () => void
  seleccionado?: boolean
  accionesMenu?: AccionItem[]
  ocultarAdjuntos?: boolean
  ajusteAutomatico?: boolean
  cerrarReversoAutomatico?: boolean
}

export const CardRepositorioDocumento = ({
  data,
  accionSeleccionar,
  seleccionado,
  accionesMenu,
  ajusteAutomatico = false,
  cerrarReversoAutomatico = false,
}: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const primaryColor = theme.palette.primary.dark
  const primaryColorMain = theme.palette.primary.main
  const paperColor = theme.palette.background.paper
  const isDarkMode = theme.palette.mode === 'dark'
  const [isFlipped, setIsFlipped] = useState(false)

  const handleClickFlipped = (value: boolean) => {
    setIsFlipped(value)
  }

  const handleClickFlippedClose = () => {
    setIsFlipped(false)
  }

  function TextoConValor(texto: string, valor: string) {
    return (
      <span>
        <span
          style={{
            color: primaryColorMain,
            fontWeight: 700,
          }}
        >
          {texto}:{' '}
        </span>{' '}
        {valor}
      </span>
    )
  }

  const TextoConValorTooltip = (
    icono: string,
    texto: string,
    valor: string,
    salto?: boolean
  ) => {
    return (
      <Box mt={salto ? '10px' : {}} sx={{ maxWidth: '100%' }}>
        <Typography
          color={'primary'}
          sx={{
            fontSize: '11px',
            fontWeight: 550,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Icono sx={{ fontSize: '15px' }}>{icono}</Icono>
          {texto}
        </Typography>
        <Typography sx={{ ml: '15px', mt: '-3px' }}>{valor}</Typography>
      </Box>
    )
  }

  const formatString = (str: string) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  }

  // #region Card anverso
  const renderCardAnverso = () => (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 1,
        aspectRatio: ajusteAutomatico ? (xs ? {} : '4 / 5') : {},
      }}
    >
      <Card
        sx={{
          borderRadius: 0,
          width: ajusteAutomatico ? (xs ? '250px' : '100%') : '200px',
          height: ajusteAutomatico ? (xs ? '310px' : '100%') : '260px',
          boxShadow: seleccionado ? undefined : 'unset',

          '&:hover': {
            boxShadow: `0px 4px 20px ${alpha(primaryColor, 0.5)}`,
          },
          overflow: 'inherit',
        }}
        elevation={3}
      >
        <CardContent sx={{ m: 0, p: 0, height: '100%' }}>
          <Box
            height={'100%'}
            display={'flex'}
            flexDirection={'column'}
            justifyContent={'space-between'}
            sx={{
              border: `solid ${theme.palette.divider} 1px`,
              transition: 'all .5s ease',
            }}
          >
            <Box
              sx={{
                transition: 'all .5s ease',
                color: seleccionado ? primaryColorMain : undefined,
                '&:hover .icono-copiar': { visibility: 'visible' },
              }}
              width={'100%'}
              height={'24px'}
              display={'flex'}
              alignItems={'center'}
              px={1}
            >
              <CiteCustom
                maxWidth="100%"
                maxWidthNoNuevo="90%"
                tipo={'hojaRuta'}
                cite={data.cite}
                tieneBorde={false}
                tipoCopia={'icono'}
                color={'text.primary'}
                textVariant={'subtitle2'}
              />
            </Box>

            <Divider
              sx={{
                transition: 'all .5s ease',
                backgroundColor: seleccionado ? primaryColorMain : undefined,
              }}
            />

            <Box
              onClick={() => handleClickFlipped(true)}
              sx={{
                p: 1,
                height: '100%',
                display: 'flex',
                alignItems: 'start',
                borderRadius: '5px',
                '&:hover': {
                  cursor: 'pointer',
                  bgcolor: alpha(theme.palette.divider, 0.05),
                },
              }}
            >
              <TextoTruncado
                contenidoLineas={4}
                text={data.asunto || ''}
                textAlign="center"
                label={'asunto'}
              />
            </Box>

            <Box
              width={'100%'}
              alignItems={'center'}
              sx={{
                mt: 'auto',
              }}
            >
              <Box display={'flex'}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    ml: 'auto',
                    mr: 1,
                    mb: 1,
                  }}
                >
                  <TextoTruncado
                    text={
                      data.fechaCreacion
                        ? formatearFecha(data.fechaCreacion, 'DD/MM/YYYY')
                        : 'Indefinido'
                    }
                    variant={'caption'}
                    color={'text.secondary'}
                    contenidoLineas={1}
                    iconoTooltip={'event'}
                    label={'Fecha creación'}
                    textoTooltip={
                      data.fechaCreacion
                        ? formatearFecha(data.fechaCreacion)
                        : 'Indefinido'
                    }
                    mostrarSiempreTooltip={true}
                  />
                </Box>
              </Box>
              <Box
                alignItems={'center'}
                sx={{
                  marginTop: 'auto',
                  borderTop: `solid ${theme.palette.divider} 1px`,
                  display: 'flex',
                }}
              >
                <Box mr="auto" pl={0.5}>
                  <SelectorEstados estadoActual={data.estado} />
                </Box>
                <Box
                  sx={{
                    height: '100%',
                    width: '70px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                  }}
                >
                  <TooltipCustom
                    title={
                      <>
                        <Box sx={{ maxWidth: '200px' }}>
                          {TextoConValorTooltip(
                            'task_alt',
                            'Acción realizada',
                            data.tipoParticipacion
                          )}
                          {TextoConValorTooltip(
                            'discount',
                            'Clasificación',
                            data.clasificacion === ParamClasificacion.PUBLICO
                              ? 'Público'
                              : formatString(data.clasificacion || ''),
                            true
                          )}
                          {TextoConValorTooltip(
                            'category',
                            'Tipo',
                            data.tipo,
                            true
                          )}
                        </Box>
                      </>
                    }
                    closeDelayDispositivoTactil={5000}
                    placement={'top'}
                  >
                    <IconButton
                      sx={{
                        '&:hover': {
                          background: (theme) =>
                            alpha(theme.palette.primary.light, 0.2),
                        },
                      }}
                    >
                      <Icono>description</Icono>
                    </IconButton>
                  </TooltipCustom>
                  {accionesMenu && accionesMenu.length > 0 && (
                    <Box>
                      <BotonAcciones
                        id={'agregarModuloSeccion'}
                        key={'agregarModuloSeccion'}
                        icono={'more_vert'}
                        texto={''}
                        variante={'icono'}
                        label={'Más acciones'}
                        color="action"
                        acciones={accionesMenu.map((accion, accionIndex) => {
                          return {
                            id: `accion-${accionIndex}`,
                            mostrar: true,
                            titulo: accion.label,
                            accion: accion.onClick,
                            desactivado: accion.disabled,
                            iconoSvg: accion.iconoSvg,
                            icono: accion.icono,
                            color: accion.color,
                            name: accion.label,
                          }
                        })}
                      />
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </CardContent>
        <CardActionArea />
      </Card>
    </Box>
  )

  // #region Card reverso
  const renderCardReverso = () => (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 1,
        aspectRatio: ajusteAutomatico ? (xs ? {} : '4 / 5') : {},
      }}
    >
      <Card
        sx={{
          borderRadius: 0,
          width: ajusteAutomatico ? (xs ? '250px' : '100%') : '200px',
          height: ajusteAutomatico ? (xs ? '310px' : '100%') : '260px',
          boxShadow: `0px 4px 20px ${alpha(primaryColor, 0.5)}`,
          background: paperColor,
        }}
        elevation={3}
        onMouseLeave={
          cerrarReversoAutomatico ? handleClickFlippedClose : undefined
        }
      >
        <CardContent
          sx={{
            m: 0,
            p: 0,
            height: '100%',
            background: alpha(isDarkMode ? primaryColor : primaryColorMain, 1),
          }}
          onClick={() => handleClickFlipped(false)}
        >
          <Box
            height={'100%'}
            display={'flex'}
            flexDirection={'column'}
            sx={{
              border: `solid ${theme.palette.divider} 1px`,
              transition: 'all .5s ease',
            }}
          >
            <Box
              sx={{
                transition: 'all .5s ease',
                color: seleccionado ? primaryColorMain : undefined,
              }}
              width={'100%'}
              height={'24px'}
              display={'flex'}
              alignItems={'center'}
              px={1}
            >
              <Typography
                color={'white'}
                variant="subtitle1"
                component={'p'}
                noWrap
              >
                Hoja de ruta
              </Typography>
            </Box>

            <Divider
              sx={{
                transition: 'all .5s ease',
                backgroundColor: seleccionado ? primaryColorMain : undefined,
              }}
            />

            <CardActionArea onClick={accionSeleccionar}>
              <Box
                sx={{
                  width: '100%',
                  p: '10px 10px 0px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Box
                  sx={{
                    border: '1px solid white',
                    p: 0.5,
                    borderRadius: 2,
                    position: 'relative',
                  }}
                >
                  <CiteCustom
                    maxWidth="100%"
                    tipo={'hojaRuta'}
                    cite={data.hojaRuta.cite}
                    tieneBorde={false}
                    tipoCopia={'icono'}
                    color={'#fff'}
                    textVariant={'subtitle2'}
                  />
                </Box>
              </Box>

              <Box
                p={1}
                display={'flex'}
                flexDirection={'column'}
                justifyContent={'start'}
              >
                <Typography
                  color={'white'}
                  align="center"
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitBoxOrient: 'vertical',
                    WebkitLineClamp: 4,
                  }}
                >
                  {data.hojaRuta.asunto}
                </Typography>
                {data.hojaRuta.asunto.length > 90 && (
                  <TooltipCustom
                    title={TextoConValor('Asunto', data.asunto)}
                    placement={'top'}
                    closeDelayDispositivoTactil={3000}
                  >
                    <InfoOutlined sx={{ ml: 'auto', color: '#fff' }} />
                  </TooltipCustom>
                )}
              </Box>
            </CardActionArea>

            <Box sx={{ display: 'flex', mt: 'auto' }}>
              <Box ml={'auto'}>
                <TooltipCustom title={'Mostrar principal'} placement={'top'}>
                  <IconButton
                    sx={{
                      '&:hover': {
                        background: alpha(paperColor, 0.2),
                      },
                    }}
                  >
                    <Icono sx={{ color: 'white' }}>keyboard_return</Icono>
                  </IconButton>
                </TooltipCustom>
              </Box>
            </Box>
          </Box>
        </CardContent>
        <CardActionArea />
      </Card>
    </Box>
  )

  return (
    <ReactCardFlip
      isFlipped={isFlipped}
      flipDirection="horizontal"
      flipSpeedBackToFront={0.8}
      flipSpeedFrontToBack={0.8}
    >
      {renderCardAnverso()}
      {renderCardReverso()}
    </ReactCardFlip>
  )
}
