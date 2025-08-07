import { diasActivos, obtenerFecha } from '@/utils/fechas'
import { Box, Card, Theme, Typography } from '@mui/material'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import { TableModelUsuarioCompartir } from './FormUsuariosCompartidos'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { Icono } from '@/components/Icono'
import { boxShadowCustom } from '@/components/botones/BotonCardConEstilo'
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  timelineItemClasses,
  TimelineSeparator,
} from '@mui/lab'

const TituloDetalle = ({ titulo }: { titulo: string }) => {
  return (
    <>
      <Typography
        variant={'subtitle2'}
        color={'primary.main'}
        fontWeight={400}
        mb={-1}
      >
        {titulo}
      </Typography>
    </>
  )
}

type Props = {
  user: TableModelUsuarioCompartir
  theme: Theme
  idUsuario?: string
  mostrarTimeline?: boolean
}

export const DetalleUsuarioCompartido = ({
  user,
  idUsuario,
  theme,
  mostrarTimeline = false,
}: Props) => {
  const fechaPermiso = user.fechaPermiso
    ? obtenerFecha(user.fechaPermiso, 'D [de] MMMM [de] YYYY')
    : undefined
  const fechaExpiracion = user.fechaExpiracion
    ? obtenerFecha(user.fechaExpiracion, 'D [de] MMMM [de] YYYY')
    : 'Sin fecha limite'

  const renderUsuario = () => ({
    mensaje: (
      <>
        <TituloDetalle titulo="Usuario" />

        <UsuarioCustomV2
          eresTu={user.idUsuario === idUsuario}
          srcFotoPerfil={user.srcFoto}
          titulo2={user.cargo}
          genero={user.genero}
          titulo={user.nombre}
          id={user.idUsuario}
          tituloReact={
            <Box ml="auto">
              <TextoTruncado
                text={user.tipoParticipante || ''}
                variant="caption"
                color="text.secondary"
                contenidoLineas={1}
              />
            </Box>
          }
        />
      </>
    ),
    icono: 'person_add_alt',
  })

  const renderFechaPermiso = () => {
    return {
      mensaje: (
        <>
          {fechaPermiso && (
            <>
              <TituloDetalle titulo="Fecha asignación" />
              <TextoTruncado text={fechaPermiso} contenidoLineas={1} />
            </>
          )}

          {fechaExpiracion && (
            <>
              <TituloDetalle titulo="Fecha expiración" />
              <TextoTruncado text={fechaExpiracion} contenidoLineas={1} />
            </>
          )}

          {fechaPermiso && false && (
            <>
              <TituloDetalle titulo="Tiempo compartido" />
              <TextoTruncado
                text={diasActivos(user.fechaPermiso, user.fechaExpiracion)}
                contenidoLineas={1}
              />
            </>
          )}
        </>
      ),
      icono: 'event',
    }
  }

  const renderAsignado = (data?: {
    nombre: string
    cargo: string
    genero?: string
    srcFoto?: string
  }) => {
    if (!data?.nombre) return undefined

    return {
      mensaje: (
        <>
          <TituloDetalle titulo="Compartido por" />
          <UsuarioCustomV2
            id={`participante-${data.nombre}-${user.idUsuario}`}
            srcFotoPerfil={data.srcFoto}
            titulo={data.nombre}
            genero={data.genero}
            titulo2={data.cargo}
          />
        </>
      ),
      icono: 'folder_shared',
    }
  }

  const detalles = [
    renderUsuario(),
    renderFechaPermiso(),
    renderAsignado(user.usuarioAsignacion),
  ].filter(Boolean)

  return (
    <Box
      sx={{
        width: '100%',
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {mostrarTimeline && (
        <Timeline
          sx={{
            [`& .${timelineItemClasses.root}:before`]: {
              flex: 0,
              padding: 0,
            },
          }}
        >
          {detalles.map((data, index: number) => {
            return (
              <TimelineItem key={index}>
                <TimelineSeparator>
                  <TimelineDot
                    variant="filled"
                    sx={{
                      backgroundColor: theme.palette.primary.main,
                      color: theme.palette.getContrastText(
                        theme.palette.grey[700]
                      ),
                    }}
                  >
                    <Icono color="inherit"> {data?.icono}</Icono>
                  </TimelineDot>
                  {index !== detalles.length - 1 && (
                    <TimelineConnector
                      sx={{ backgroundColor: theme.palette.divider }}
                    />
                  )}
                </TimelineSeparator>
                <TimelineContent>
                  <Card
                    sx={{
                      border: `1px solid ${theme.palette.divider}`,
                      boxShadow: boxShadowCustom(theme),
                      width: `100%`,
                      minWidth: { xs: '100px', sm: '350px' },
                      flexDirection: 'column',
                      display: 'flex',
                      gap: 1,
                      my: 1,
                      p: 2,
                    }}
                  >
                    {data?.mensaje}
                  </Card>
                </TimelineContent>
              </TimelineItem>
            )
          })}
        </Timeline>
      )}

      {!mostrarTimeline && (
        <>
          {detalles.map((data, index: number) => {
            return (
              <Card
                key={index}
                sx={{
                  border: `1px solid ${theme.palette.divider}`,
                  boxShadow: boxShadowCustom(theme),
                  width: `100%`,
                  minWidth: { xs: '100px', sm: '350px' },
                  flexDirection: 'column',
                  display: 'flex',
                  gap: 1,
                  my: 1,
                  p: 2,
                }}
              >
                {data?.mensaje}
              </Card>
            )
          })}
        </>
      )}
    </Box>
  )
}
