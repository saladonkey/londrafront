'use client'
import { useEffect } from 'react'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { useRouter, useSearchParams } from 'next/navigation'
import { imprimir } from '@/utils/imprimir'
import { delay, guardarCookie, InterpreteMensajes } from '@/utils'
import { Servicios } from '@/services'
import { Constantes } from '@/config/Constantes'
import { Box } from '@mui/material'
import { ParsedUrlQuery } from 'querystring'
import { useAlerts, useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'

export default function CiudadaniaPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const { cargarUsuarioManual } = useAuth()
  const { borrarCookiesSesion } = useSession()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const autorizarCiudadania = async (parametros: ParsedUrlQuery) => {
    try {
      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/ciudadania-autorizar`,
        body: {},
        params: parametros,
        headers: {
          accept: 'application/json',
        },
      })

      imprimir(`Sesión Autorizada`, respuesta)
      guardarCookie('token', respuesta.access_token)
      guardarCookie('access_time', respuesta.access_time)
      await cargarUsuarioManual()
    } catch (e) {
      imprimir(`Error al autorizar sesión`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })

      // endSession
      borrarCookiesSesion()
      if (e && typeof e === 'object' && 'url' in e) {
        if (e.url && typeof e.url === 'string') {
          await delay(3000)
          router.replace(e.url)
        }
        return
      }
      // endSession

      mostrarFullScreen()
      await delay(1000)
      router.replace('/inicio')
      ocultarFullScreen()
    }
  }

  const validar = async () => {
    const parametros = Object.fromEntries(searchParams.entries())
    imprimir(`parámetros: `, parametros)

    if (Object.keys(parametros).length == 0 || searchParams.has('error')) {
      router.replace('/inicio')
      return
    }

    await delay(1000)
    await autorizarCiudadania(parametros)
  }

  useEffect(() => {
    validar().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box minHeight="100vh">
      <FullScreenLoading mensaje={'Ingresando con Ciudadanía'} />
    </Box>
  )
}
