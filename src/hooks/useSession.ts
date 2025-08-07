import {
  InterpreteMensajes,
  delay,
  eliminarCookie,
  guardarCookie,
  leerCookie,
} from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { estadosSinPermiso, peticionFormatoMetodo, Servicios } from '@/services'
import { verificarToken } from '@/utils/token'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { Constantes } from '@/config/Constantes'
import { useAlerts } from './useAlerts'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

export const useSession = () => {
  const { Alerta } = useAlerts()

  const { setLoadingPagina } = useProgresoLinealPagina()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const sesionPeticion = async ({
    url,
    tipo = 'get',
    body,
    headers,
    params,
    responseType,
    withCredentials,
  }: peticionFormatoMetodo) => {
    try {
      if (!verificarToken(leerCookie('token') ?? '')) {
        imprimir(`Token caducado ⏳`)
        await actualizarSesion()
      }

      const tokenAcceso = leerCookie('token')
      if (!tokenAcceso) {
        throw { response: { data: 'La sesión ha expirado' } }
      }

      const cabeceras = {
        accept: 'application/json',
        Authorization: `Bearer ${tokenAcceso ?? ''}`,
        ...headers,
      }

      imprimir(`enviando 🔐🌍`, body, tipo, url, cabeceras)
      const response = await Servicios.peticionHTTP({
        url,
        tipo,
        headers: cabeceras,
        body,
        params,
        responseType,
        withCredentials,
      })
      imprimir('respuesta 🔐📡', body, tipo, url, response)
      return response.data
    } catch (e: import('axios').AxiosError | any) {
      if (e.code === 'ECONNABORTED') {
        throw new Error('La petición está tardando demasiado')
      }

      if (Servicios.isNetworkError(e)) {
        throw new Error('Error en la conexión 🌎')
      }

      if (estadosSinPermiso.includes(e.response?.status)) {
        mostrarFullScreen()
        await cerrarSesion()
        ocultarFullScreen()
        return
      }

      throw e.response?.data || 'Ocurrió un error desconocido'
    }
  }

  const borrarCookiesSesion = () => {
    eliminarCookie('token') // Eliminando access_token
    eliminarCookie('jid') // Eliminando refresh token
    eliminarCookie('access_time') // Eliminando fecha del último acceso
    eliminarCookie('scope')
    eliminarCookie('cargo')
    eliminarCookie('participante')
    eliminarCookie('rutasAcceso')
    eliminarCookie('rutaPrincipal')
    eliminarCookie('idSolicitud')
    eliminarCookie('pathAprobarCD')
    eliminarCookie('regional')
    eliminarCookie('modoVistaTabla')
    eliminarCookie('rotarDocAutomatico')
  }

  const cerrarSesion = async () => {
    try {
      setLoadingPagina(true, 'Cerrando sesión')
      await delay(500)
      const token = leerCookie('token')
      borrarCookiesSesion()

      const respuesta = await Servicios.get({
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        url: `${Constantes.baseUrl}/logout`,
      })
      imprimir(`finalizando con respuesta`, respuesta)

      if (respuesta?.url) {
        window.location.href = respuesta?.url
      } else {
        window.location.reload()
      }
    } catch (e) {
      imprimir(`Error al cerrar sesión: `, e)
      window.location.reload()
    } finally {
      setLoadingPagina(false, 'cerrando sesion')
    }
  }

  const actualizarSesion = async () => {
    imprimir(`Actualizando token 🚨`)

    try {
      const tokenAcceso = leerCookie('token')
      if (!tokenAcceso) {
        throw { response: { data: 'La sesión ha expirado' } }
      }

      const respuesta = await Servicios.post({
        url: `${Constantes.baseUrl}/token`,
        body: {
          token: leerCookie('token'),
        },
      })

      guardarCookie('token', respuesta.datos?.access_token)

      // Esperamos a que el token se haya registrado por completo en la cookie
      await delay(500)
    } catch (e) {
      await cerrarSesion()
    }
  }

  const sesionPeticionDatos = async <T>(
    params: peticionFormatoMetodo & {
      mostrarMensajeExito?: boolean
      mostrarMensajeError?: boolean
    }
  ) => {
    params.mostrarMensajeExito =
      typeof params.mostrarMensajeExito !== 'undefined'
        ? params.mostrarMensajeExito
        : false
    params.mostrarMensajeError =
      typeof params.mostrarMensajeError !== 'undefined'
        ? params.mostrarMensajeError
        : true
    try {
      const result: SesionPeticionDatosResult<T> = await sesionPeticion(params)
      const mensaje = InterpreteMensajes(result)
      if (params.mostrarMensajeExito) {
        Alerta({ mensaje, variant: 'success' })
      }
      return {
        esCorrecto: true,
        datos: result.datos,
        mensaje,
      }
    } catch (err: unknown) {
      const mensaje = InterpreteMensajes(err)
      if (params.mostrarMensajeError) {
        Alerta({ mensaje, variant: 'error' })
      }
      const datos = (
        err && typeof err === 'object' && 'datos' in err ? err.datos : undefined
      ) as T
      return { esCorrecto: false, mensaje: mensaje, datos }
    }
  }

  return {
    sesionPeticion,
    sesionPeticionDatos,
    cerrarSesion,
    borrarCookiesSesion,
  }
}

export type SesionPeticionDatosResult<T> = {
  esCorrecto: boolean
  datos?: T
  mensaje?: string
}
