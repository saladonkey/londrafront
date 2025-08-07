import {
  Box,
  Card,
  CardActionArea,
  Grid,
  Stack,
  Typography,
  useTheme,
} from '@mui/material'
import { FotoPerfil } from '@/components/foto-perfil/FotoPerfil'
import 'dayjs/locale/es'
import { Icono } from '@/components/Icono'
import { leerCookie } from '@/utils'
import { useAlerts } from '@/hooks'
import { obtenerFecha } from '@/utils/fechas'
import { obtenerImagenDefaultUsuario } from '@/context/ImagenesProvider'

export type ItemSeguimientoType = {
  estado: 'PENDIENTE' | 'COMPLETADO'
  derivadoPor?: {
    titulo?: string
    nombre: string
    genero: string | undefined
    fecha: string
  }
  derivadoA?: {
    titulo?: string
    fecha: string
    nombre: string
    accion: string
    docRespuesta?: {
      nombreUUID: string
      nombre: string
      tamanioBytes: number
      url: string
    }
  }
}
type Props = {
  item: ItemSeguimientoType
  esUltimo: boolean
  bgColorCard?: string
}

export const CardSeguimientoSolicitud = ({
  item,
  esUltimo,
  bgColorCard,
}: Props) => {
  const theme = useTheme()
  const { Alerta } = useAlerts()

  const descargarPDF = async (url: string, nombre: string) => {
    const request = await fetch(`${url}`, {
      headers: { Authorization: `Bearer ${leerCookie('token') ?? ''}` },
    })
    if (request.status !== 200) {
      Alerta({
        mensaje: `No se pudo encontrar el archivo para descargar.`,
        variant: 'error',
      })
      return
    }
    const defaultTemplate = await request.blob()
    const template = defaultTemplate

    //descargamos el documento
    saveDataToFile(template, nombre, 'application/pdf')
  }

  const saveDataToFile = (data: Blob, fileName: string, mimeType: string) => {
    const blob = new Blob([data], { type: mimeType })
    const url = window.URL.createObjectURL(blob)
    downloadURL(url, fileName)
    setTimeout(() => {
      window.URL.revokeObjectURL(url)
    }, 1000)
  }

  const downloadURL = (data: string, fileName: string) => {
    const a = document.createElement('a')
    a.href = data
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const renderCardRespuestaPDF = (docRespuesta: {
    nombreUUID: string
    nombre: string
    tamanioBytes: number
    url: string
  }) => {
    return (
      <Box
        sx={{
          mt: 1,
          width: '100%',
          display: 'grid',
        }}
      >
        <CardActionArea
          sx={{
            borderRadius: 3,
          }}
          component="span"
          onClick={() => {
            if (!docRespuesta?.url) return
            descargarPDF(docRespuesta?.url, docRespuesta.nombre)
          }}
        >
          <Card
            variant={'outlined'}
            sx={{
              borderRadius: 3,
              p: 1,
            }}
          >
            <Stack direction="row" alignItems={'center'}>
              <Stack direction={'row'} spacing={1} alignItems={'center'}>
                <Icono fontSize="small">picture_as_pdf</Icono>
                <Stack direction={'column'} sx={{ display: 'grid' }}>
                  <Typography
                    sx={{
                      width: '100%',
                      display: '-webkit-box',
                      overflow: 'hidden',
                      WebkitBoxOrient: 'vertical',
                      textOverflow: 'ellipsis',
                      WebkitLineClamp: `${1}`,
                    }}
                    variant="caption"
                  >
                    {docRespuesta.nombre}
                  </Typography>
                  <Typography variant="caption" color={'text.secondary'}>
                    {(docRespuesta.tamanioBytes / 1000 / 1000).toFixed(2)} Mb
                  </Typography>
                </Stack>
              </Stack>
            </Stack>
          </Card>
        </CardActionArea>
      </Box>
    )
  }

  const renderUser = () => {
    if (!item.derivadoPor) return <></>

    return (
      <Box padding={1} minWidth={'320px'}>
        <Box
          display={'flex'}
          alignItems={'center'}
          width={'100%'}
          justifyContent={'left'}
        >
          <Box mr={2}>
            <FotoPerfil
              imagenSrc={obtenerImagenDefaultUsuario(item.derivadoPor?.genero)}
            />
          </Box>
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignItems={'start'}
            justifyContent={'center'}
          >
            <Typography variant={'body2'} color="primary" fontWeight={500}>
              {item.derivadoPor.nombre.toUpperCase()}
            </Typography>
            {item.derivadoPor.titulo && (
              <Typography variant={'caption'} color="text.secondary">
                {item.derivadoPor.titulo}
              </Typography>
            )}
            {esUltimo && item.estado === 'PENDIENTE' && (
              <Typography variant={'caption'}>
                Sin respuesta desde{' '}
                {obtenerFecha(
                  item.derivadoPor.fecha,
                  'D [de] MMMM [de] YYYY [a las] HH:mm'
                )}
              </Typography>
            )}
          </Box>
        </Box>

        {item.derivadoA && (
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignItems={'end'}
            justifyContent={'center'}
          >
            <Typography variant={'caption'}>{item.derivadoA.accion}</Typography>
            <Typography variant={'body2'} fontWeight={500}>
              {item.derivadoA.nombre.toUpperCase()}
            </Typography>
            {item.derivadoA.titulo && (
              <Typography variant={'caption'} color="text.secondary">
                {item.derivadoA.titulo}
              </Typography>
            )}
            <Typography variant={'caption'} color="text.secondary">
              {obtenerFecha(
                item.derivadoA.fecha,
                'D [de] MMMM [de] YYYY [a las] HH:mm'
              )}
            </Typography>
            {item.derivadoA.docRespuesta &&
              renderCardRespuestaPDF(item.derivadoA.docRespuesta)}
          </Box>
        )}
      </Box>
    )
  }

  return (
    <>
      <Card
        variant="elevation"
        elevation={2}
        sx={{
          maxWidth: '320px',
          borderRadius: 2,
          background: bgColorCard
            ? bgColorCard
            : theme.palette.background.paper,
        }}
      >
        <Grid container>
          <Grid item xs={12}>
            {renderUser()}
          </Grid>
        </Grid>
      </Card>
    </>
  )
}
