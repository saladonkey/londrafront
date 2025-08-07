import {
  Box,
  Skeleton,
  Typography,
  Divider,
  useTheme,
  useMediaQuery,
  Collapse,
  Card,
} from '@mui/material'
import Image from 'next/image'
import { SeguimientoSolicitud } from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/[id]/seguimiento/SeguimientoSolicitud'
import { Constantes } from '@/config/Constantes'
import { IconoBoton } from '@/components/botones/IconoBoton'
import { ItemSeguimientoType } from '@/app/admin/(correspondencia)/(funcionario)/documentos/ui/seguimiento/CardSeguimientoDocumento'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { useState } from 'react'
import { SelectorEstados } from '@/components/estados/SelectorEstado'

type SeguimientoExternoProps = {
  loading: boolean
  hojaRuta: any
  datosSeguimiento: ItemSeguimientoType[]
  cambiarDeRuta: (ruta: string) => void
}

export const RenderSeguimientoSolicitudExterno = ({
  loading,
  hojaRuta,
  datosSeguimiento,
  cambiarDeRuta,
}: SeguimientoExternoProps) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [menuExpandido, setMenuExpandido] = useState(true)
  const handleMenuExpandido = () => {
    setMenuExpandido(!menuExpandido)
  }
  const renderEtiqueta = (label: string, texto: string) => (
    <Box
      sx={{
        display: 'flex',
        borderTop: `1px solid ${theme.palette.divider}`,
        p: 1,
        flexDirection: {
          xs: 'column',
          sm: 'initial',
        },
      }}
    >
      <Typography variant={'body1'} mr={0.5} fontWeight={550}>
        {label}:
      </Typography>
      <Typography variant={'body1'} marginLeft={xs ? '20px' : 'auto'}>
        {texto}
      </Typography>
    </Box>
  )

  const renderEtiquetaEstado = (label: string, texto: string) => (
    <Box
      sx={{
        display: 'flex',
        borderTop: `1px solid ${theme.palette.divider}`,
        p: 1,
        flexDirection: {
          xs: 'column',
          sm: 'initial',
        },
      }}
    >
      <Typography variant={'body1'} mr={0.5} fontWeight={550}>
        {label}:
      </Typography>
      <Box ml={'auto'}>
        <SelectorEstados key={'estado-solicitud'} estadoActual={texto} />
      </Box>
    </Box>
  )

  const renderError = (mensaje: string) => (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        flexDirection: 'column',
        p: xs ? 1 : 3,
      }}
    >
      <Box sx={{ maxWidth: 600 }}>
        <Divider />
        <Typography
          sx={{
            textAlign: 'center',
            p: 2,
            color:
              theme.palette.mode == 'dark'
                ? theme.palette.secondary.light
                : '#78909C',
          }}
        >
          {mensaje}
        </Typography>
        <Divider />
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          flexShrink: 0,
          width: '100%',
          maxWidth: 600,
          position: 'relative',
          m: xs ? 1 : 3,
        }}
      >
        <Image
          src={`${Constantes.sitePath}/img/no-data.png`}
          alt={'archivo no encontrado'}
          priority={true}
          layout="fill"
          objectFit="contain"
        />
      </Box>

      <Box>
        <IconoBoton
          id={'verificar'}
          texto={'VERIFICAR OTRO'}
          icono={'search'}
          descripcion={'Verificar otro documento'}
          accion={() => cambiarDeRuta('/seguimiento-hoja-ruta')}
          variant="outlined"
        />
      </Box>
    </Box>
  )

  if (loading) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: theme.palette.background.default,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          p: 2,
          overflow: 'auto',
        }}
      >
        <Skeleton
          variant="rectangular"
          key={`skeleton-flujo-titulo`}
          height={'10%'}
          width={'100%'}
          sx={{
            borderRadius: 1,
            maxWidth: '500px',
            m: 1,
          }}
        />
        <Skeleton
          variant="rectangular"
          key={`skeleton-flujo-body`}
          height={'70%'}
          width={'100%'}
          sx={{
            borderRadius: 1,
            m: 1,
            maxWidth: '700px',
          }}
        />
      </Box>
    )
  } else {
    if (datosSeguimiento && datosSeguimiento.length > 0) {
      return (
        <Box sx={{ display: 'flex', height: '100%' }}>
          <Card
            sx={{
              position: 'absolute',
              borderRadius: '10px 10px 10px 10px',
              m: 1,
              bottom: '60px',
              left: xs ? '-5px' : '10px',
              maxWidth: xs ? '100%' : '500px',
              zIndex: 2,
            }}
            elevation={1}
          >
            <Card
              sx={{
                paddingLeft: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: menuExpandido
                  ? '10px 10px 0px 0px'
                  : '10px 10px 10px 10px',
                cursor: 'pointer',
                bgcolor: 'background.paper',
                borderTop: `solid ${theme.palette.divider} 1px`,
                borderRight: `solid ${theme.palette.divider} 1px`,
                borderLeft: `solid ${theme.palette.divider} 1px`,
                borderBottom: !menuExpandido
                  ? `solid ${theme.palette.divider} 1px`
                  : {},
              }}
              onClick={handleMenuExpandido}
            >
              <Typography variant={'body1'} fontWeight={550} color={'primary'}>
                Detalles de la hoja de ruta
              </Typography>
              <IconoTooltip
                accion={handleMenuExpandido}
                titulo={menuExpandido ? 'Contraer' : 'Expandir'}
                icono={
                  menuExpandido ? 'keyboard_arrow_up' : 'keyboard_arrow_down'
                }
                name="btn-expandir-acciones"
                id="btn-expandir-acciones"
                color="inherit"
              />
            </Card>
            <Box
              display={'flex'}
              flexDirection={'column'}
              sx={{
                backgroundColor: menuExpandido
                  ? theme.palette.background.default
                  : '',
                transition: 'all .25s ease-in-out',
                overflow: 'hidden',
              }}
            >
              <Card
                sx={{
                  background: theme.palette.background.paper,
                  borderRadius: '0px 0px 10px 10px',
                  borderRight: menuExpandido
                    ? `solid ${theme.palette.divider} 1px`
                    : undefined,
                  borderLeft: menuExpandido
                    ? `solid ${theme.palette.divider} 1px`
                    : undefined,
                  borderBottom: menuExpandido
                    ? `solid ${theme.palette.divider} 1px`
                    : undefined,
                  overflow: 'hidden',
                  overflowY: 'auto',
                  marginRight: 10,
                  width: '100%',
                }}
              >
                <Collapse in={menuExpandido} timeout={500}>
                  <Box
                    sx={{
                      maxHeight: '350px',
                    }}
                  >
                    {hojaRuta.asunto &&
                      renderEtiqueta('Asunto', hojaRuta.asunto)}

                    {hojaRuta.cite &&
                      renderEtiqueta('Hoja de ruta', hojaRuta.cite)}

                    {hojaRuta.estado &&
                      renderEtiquetaEstado('Estado', hojaRuta.estado as string)}
                  </Box>
                </Collapse>
              </Card>
            </Box>
          </Card>

          <SeguimientoSolicitud seguimientoData={datosSeguimiento as any} />
        </Box>
      )
    } else if (hojaRuta) {
      return renderError('Esta hoja de ruta aún no tiene derivaciones')
    } else {
      return renderError(
        'No se ha encontrado esta hoja de ruta o ha ocurrido un error.'
      )
    }
  }
}
