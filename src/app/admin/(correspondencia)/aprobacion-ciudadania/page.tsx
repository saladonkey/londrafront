'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { imprimir } from '@/utils/imprimir'
import { useAuth } from '@/context/AuthProvider'
import { eliminarCookie, leerCookie, obtenerRutaPrincipal } from '@/utils'
import { BackdropVista } from '@/components/progreso/Backdrop'
import { Box, Grid, Skeleton, useMediaQuery, useTheme } from '@mui/material'
import { SkeletonCardSolicitud } from '../(compartidos)/card-solicitud/SkeletonCardSolicitud'
import { ParamModoVistaPresentacion } from '@/app/inicio/types/loginTypes'
import SolicitudCiudadaniaAprobacion from '../(solicitudes-externas)/solicitudes/confirmar/[id]/ui/SolicitudCiudadaniaAprobacion'

const AprobacionCiudadania = () => {
  // PARAMETRO
  const mostrarSolicitudCiudadano = false
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const router = useRouter()
  const searchParams = useSearchParams()
  const { usuario, rolUsuario, modoVistaTablaSeleccionado } = useAuth()
  const [idSolicitudCiudadano, setIdSolicitudCiudadano] = useState<
    string | null
  >(null)

  const GenerarSkeletonLista = (cantidad: number) => {
    return Array.from({ length: cantidad }, (_, index) => (
      <Skeleton
        variant="rectangular"
        key={`skeleton-${index}`}
        height="45px"
        sx={{ mb: 2, borderRadius: 1.5 }}
      />
    ))
  }

  const renderSkeleton = () => {
    if (modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD) {
      return (
        <Box width={'100%'} height={'100%'} p={2}>
          <Skeleton
            variant="rectangular"
            key="skeleton-a"
            height="100px"
            sx={{ mb: 2, borderRadius: '20px 20px 5px 5px' }}
          />
          <SkeletonCardSolicitud cantidad={10} />
        </Box>
      )
    } else {
      return (
        <Box
          width={'100%'}
          height={'100%'}
          p={{
            xs: 2,
            sm: 2,
            md: 4,
          }}
        >
          <Skeleton
            variant="rectangular"
            key="skeleton-a"
            height="100px"
            sx={{ mb: 2, borderRadius: '20px 20px 5px 5px' }}
          />

          <Box width={'100%'} height={'100%'} p={1}>
            {GenerarSkeletonLista(10)}
          </Box>
        </Box>
      )
    }
  }

  const obtenerMensaje = (
    params: Record<string, string>,
    path: string | undefined
  ) => {
    if (params.estado === 'true' && params.verificado === 'true') {
      return {
        menAprobacion:
          path === 'solicitudDeCiudadanoDigital'
            ? 'La solicitud fue aprobada satisfactoriamente y en consecuencia fue admitida por ventanilla digital.'
            : 'El documento fue aprobado exitosamente con Ciudadanía digital.',
        varAprobacion: 'success',
      }
    } else {
      return {
        menAprobacion: params.mensaje || 'Solicitud no encontrada.',
        varAprobacion: 'warning',
      }
    }
  }

  const redireccionandoPagina = (
    path: string | undefined,
    menAprobacion: string,
    varAprobacion: string
  ) => {
    imprimir('inicio de bloque de redirección de aprobaciones')
    const bandeja = usuario?.roles.find(
      (rol: any) => rol.idRol === rolUsuario?.idRol
    )?.bandejaPrincipal

    let idSolicitud: string | null = null
    let armarPathConMensaje: string = obtenerRutaPrincipal()

    if (path === 'solicitudDeCiudadanoDigital') {
      idSolicitud = leerCookie('idSolicitud') || null
      setIdSolicitudCiudadano(idSolicitud)
      eliminarCookie('idSolicitud')
    }

    const pathMensaje = `&menAprobacion=${encodeURIComponent(menAprobacion)}&varAprobacion=${encodeURIComponent(varAprobacion)}${idSolicitud ? `&abrirModal=${idSolicitud}` : ''}`
    if (path) {
      armarPathConMensaje =
        path === 'solicitudDeCiudadanoDigital'
          ? `solicitudes?limite=10&pagina=1&modo=${modoVistaTablaSeleccionado}${pathMensaje}`
          : `${path}${pathMensaje}`
    } else if (bandeja) {
      armarPathConMensaje = bandeja
    }
    imprimir('redirigiendo a: ', armarPathConMensaje)
    router.replace(armarPathConMensaje)
  }

  const procesarAprobacion = (params: Record<string, string>) => {
    imprimir('Procesando aprobación...')
    const path = leerCookie('pathAprobarCD')
    eliminarCookie('pathAprobarCD')
    const { menAprobacion, varAprobacion } = obtenerMensaje(params, path)
    redireccionandoPagina(path, menAprobacion, varAprobacion)
  }

  useEffect(() => {
    const params: Record<string, string> = {}
    for (const [key, value] of searchParams.entries()) {
      params[key] = value
    }
    procesarAprobacion(params)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <BackdropVista
        color={'inherit'}
        titulo={'Redireccionando, espere por favor.'}
        cargando={true}
      />

      {mostrarSolicitudCiudadano && idSolicitudCiudadano ? (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            background: theme.palette.background.paper,
          }}
        >
          <Box height={xs || sm ? '3rem' : '5rem'} />
          <Box
            sx={{
              justifyContent: 'center',
              alignItems: 'center',
              display: 'flex',
            }}
          >
            <Grid
              container
              justifyContent="center"
              alignItems="center"
              sx={{
                maxWidth: '1000px',
                margin: '0 15px 0 15px',
              }}
            >
              <SolicitudCiudadaniaAprobacion
                idSolicitud={idSolicitudCiudadano}
                mostrarItems={false}
              />
            </Grid>
          </Box>
          <Box height={'50px'} />
        </Box>
      ) : (
        renderSkeleton()
      )}
    </>
  )
}

export default AprobacionCiudadania
