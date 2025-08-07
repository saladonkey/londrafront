import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { EstadoDocumento } from '@/types/hojaRutaTypes'
import { DocumentoType } from '../../(funcionario)/documentos/types/documentosTypes'
import ReactCardFlip from 'react-card-flip'
import {
  Box,
  Card,
  CardActionArea,
  Divider,
  IconButton,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import CustomMensajeEstado from '@/components/estados/CustomMensajeEstado'
import { useState } from 'react'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { ValidezLegal } from '@/app/admin/(configuracion)/tipos-documento/constants'

type Props = {
  data: DocumentoType
  accionSeleccionar?: () => void
  abrirModalAprobacion: (data: DocumentoType) => void
  seleccionado?: boolean
  ocultarAdjuntos?: boolean
  ajusteAutomatico?: boolean
  cerrarReversoAutomatico?: boolean
}

export const CardAprobacionDocumento = ({
  data,
  accionSeleccionar,
  seleccionado,
  ajusteAutomatico = false,
  cerrarReversoAutomatico = false,
  abrirModalAprobacion,
}: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const primaryColor = theme.palette.primary.dark
  const primaryColorMain = theme.palette.primary.main
  const paperColor = theme.palette.background.paper
  const isDarkMode = theme.palette.mode === 'dark'
  const [isFlipped, setIsFlipped] = useState(false)

  const handleClickFlipped = () => {
    setIsFlipped(!isFlipped)
  }

  const handleClickFlippedClose = () => {
    setIsFlipped(false)
  }

  const formatDateDescription = (dateString: string): string => {
    const [day, month, year] = dateString.split('/')

    const months: string[] = [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ]
    const monthName: string = months[parseInt(month, 10) - 1]

    return ` ${day} de ${monthName} del ${year}`
  }

  const TextoConValorTooltip = (
    icono: string,
    texto: string,
    valor: string,
    salto?: boolean
  ) => {
    return (
      <Box mt={salto ? '5px' : {}} sx={{ maxWidth: '100%' }}>
        <Box
          sx={{
            fontSize: '11px',
            fontWeight: 550,
            display: 'flex',
            alignItems: 'center',
            mr: '5px',
          }}
        >
          <TooltipCustom title={valor}>
            <Box sx={{ p: 0, m: 0, display: 'flex', alignItems: 'center' }}>
              <Icono sx={{ fontSize: '15px', mr: '5px' }}>{icono}</Icono>
            </Box>
          </TooltipCustom>
          <Typography
            color={'primary'}
            variant={'subtitle2'}
            sx={{
              fontSize: '11px',
              fontWeight: 550,
              display: 'flex',
              alignItems: 'center',
              mr: '5px',
            }}
            noWrap
          >
            {texto}
          </Typography>
        </Box>
        <Typography
          noWrap
          variant={'subtitle2'}
          sx={{ ml: '20px', mt: '-3px' }}
        >
          {valor}
        </Typography>
      </Box>
    )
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
        }}
        elevation={3}
      >
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            p: '0px',
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              p: '0px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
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
              <TooltipOverflow
                text={data.cite}
                cortarPalabra={true}
                mostrarIcono={false}
              />
            </Box>
            <Divider />

            <Box onClick={handleClickFlipped} sx={{ flexGrow: 1, p: 0, m: 0 }}>
              <Box sx={{ maxWidth: '100%', p: 1 }}>
                {TextoConValorTooltip(
                  'topic',
                  'Cite hoja de ruta',
                  data.hojaRuta.cite
                )}
                {TextoConValorTooltip('category', 'Tipo', data.tipo, true)}
                {TextoConValorTooltip(
                  'more_time',
                  'Fecha creación',
                  formatDateDescription(data.fechaCreacion),
                  true
                )}
                {TextoConValorTooltip(
                  'query_builder',
                  'fecha  modificación',
                  formatDateDescription(data.fechaModificacion),
                  true
                )}
              </Box>
            </Box>
          </Box>

          <Box
            bottom={0}
            left={0}
            right={0}
            width={'100%'}
            alignItems={'center'}
            sx={{
              mt: 'auto',
            }}
          >
            <Box display={'flex'}>
              <TooltipCustom title={'Adjuntos'} placement={'top'}>
                <IconButton
                  sx={{
                    '&:hover': {
                      background: (theme) =>
                        alpha(theme.palette.primary.light, 0.2),
                    },
                  }}
                  onClick={handleClickFlipped}
                >
                  <Icono>summarize</Icono>
                </IconButton>
              </TooltipCustom>
            </Box>
            <Box
              bottom={0}
              left={0}
              right={0}
              display={'flex'}
              width={'100%'}
              height={'32px'}
              alignItems={'center'}
              sx={{
                marginTop: 'auto',
                borderTop: `solid ${theme.palette.divider} 1px`,
                display: 'flex',
              }}
            >
              <Box mr="auto" pl={1}>
                <Typography
                  color={'inherit'}
                  align="left"
                  variant="caption"
                  noWrap
                >
                  {data.estado && (
                    <CustomMensajeEstado
                      titulo={data.estado}
                      descripcion={data.estado}
                      color={
                        data.estado === EstadoDocumento.EN_REVISION
                          ? 'primary'
                          : data.estado === EstadoDocumento.REVISADO
                            ? 'success'
                            : data.estado === EstadoDocumento.OBSERVADO
                              ? 'warning'
                              : data.estado === EstadoDocumento.BORRADOR
                                ? 'secondary'
                                : 'inherit'
                      }
                    />
                  )}
                </Typography>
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
                <Box key={`${data.id}-acciones`}>
                  {data.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL && (
                    <IconoTooltip
                      id={`${data.id}-aprobar-documento`}
                      titulo={'Aprobar con Ciudadanía'}
                      color={'success'}
                      accion={() => {
                        abrirModalAprobacion(data)
                      }}
                      icono={'fingerprint'}
                      name={'Aprobar con Ciudadanía'}
                    />
                  )}
                  {data.validezLegal === ValidezLegal.FIRMA_DIGITAL && (
                    <IconoTooltip
                      id={`${data.id}-firmar-documento`}
                      titulo={'Firmar digitalmente'}
                      color={'primary'}
                      icono={'done_all'}
                      name={'Firmar digitalmente'}
                    />
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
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
        <Box
          sx={{
            m: 0,
            p: 0,
            height: '100%',
            background: alpha(isDarkMode ? primaryColor : primaryColorMain, 1),
            color: '#fff',
          }}
          onClick={handleClickFlipped}
        >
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
              }}
              width={'100%'}
              height={'24px'}
              display={'flex'}
              alignItems={'center'}
              px={1}
            >
              <Typography
                color={'white'}
                variant="subtitle2"
                component={'p'}
                noWrap
              >
                Documentos adjuntos
              </Typography>
            </Box>

            <Divider
              sx={{
                transition: 'all .5s ease',
                backgroundColor: seleccionado ? primaryColorMain : undefined,
              }}
            />

            <CardActionArea
              onClick={accionSeleccionar}
              sx={{ p: 1, overflowY: 'auto' }}
            >
              {data.adjuntos.map((adjunto, index) => (
                <Box
                  key={`id-adjunto-${adjunto.id}-${index}`}
                  sx={{
                    fontSize: '11px',
                    fontWeight: 550,
                    display: 'flex',
                    alignItems: 'center',
                    mr: '5px',
                  }}
                >
                  <TooltipCustom title={adjunto.nombre}>
                    <Box
                      sx={{ p: 0, m: 0, display: 'flex', alignItems: 'center' }}
                    >
                      <Icono
                        sx={{ fontSize: '17px', mr: '2px', color: 'inherit' }}
                      >
                        arrow_right
                      </Icono>
                    </Box>
                  </TooltipCustom>
                  <Typography
                    color={'inherit'}
                    variant={'subtitle2'}
                    sx={{
                      fontWeight: 550,
                      display: 'flex',
                      alignItems: 'center',
                      mr: '5px',
                    }}
                    noWrap
                  >
                    {adjunto.nombre}
                  </Typography>
                </Box>
              ))}
            </CardActionArea>

            <Box
              bottom={0}
              left={0}
              right={0}
              width={'100%'}
              alignItems={'center'}
              sx={{
                mt: 'auto',
              }}
            >
              <Box display={'flex'}>
                <TooltipCustom title={'Ver Documento'} placement={'top'}>
                  <IconButton
                    sx={{
                      '&:hover': {
                        background: alpha(paperColor, 0.2),
                      },
                    }}
                  >
                    <Icono sx={{ color: 'white' }}>description</Icono>
                  </IconButton>
                </TooltipCustom>
              </Box>
              <Box
                bottom={0}
                left={0}
                right={0}
                display={'flex'}
                width={'100%'}
                height={'32px'}
                alignItems={'center'}
                sx={{
                  marginTop: 'auto',
                  borderTop: `solid ${theme.palette.divider} 1px`,
                }}
              >
                <Box key={`${data.id}-acciones`} sx={{ ml: 'auto' }}>
                  {data.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL && (
                    <IconoTooltip
                      id={`${data.id}-aprobar-documento`}
                      titulo={'Aprobar con Ciudadanía'}
                      color={'inherit'}
                      sx={{ color: '#fff' }}
                      accion={() => {
                        abrirModalAprobacion(data)
                      }}
                      icono={'fingerprint'}
                      name={'Aprobar con Ciudadanía'}
                    />
                  )}
                  {data.validezLegal === ValidezLegal.FIRMA_DIGITAL && (
                    <IconoTooltip
                      id={`${data.id}-firmar-documento`}
                      titulo={'Firmar digitalmente'}
                      color={'inherit'}
                      sx={{ color: '#fff' }}
                      //accion={() => obtenerDatosFirma([data.id])}
                      //desactivado={verificarHabilitacionFirma(data)}
                      icono={'done_all'}
                      name={'Firmar digitalmente'}
                    />
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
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
