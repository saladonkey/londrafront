import { Servicios, peticionFormatoMetodo } from '@/services'
import { imprimir } from './imprimir'
import { InterpreteMensajes } from './interpreteMensajes'
import { SesionPeticionDatosResult } from '@/hooks'
import { guardarCookie, leerCookie } from './cookies'
import { verificarToken } from './token'
import { Constantes } from '@/config/Constantes'
import { delay } from './utilidades'
import { Method } from 'axios'

export const sesionPeticionDatosSinAlertaDeError = async <T>(
  params: peticionFormatoMetodo
): Promise<SesionPeticionDatosResult<T>> => {
  try {
    if (!verificarToken(leerCookie('token') ?? '')) {
      await actualizarSesion()
    }

    const response = await Servicios.peticionHTTP({
      url: params.url,
      tipo: params.tipo,
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${leerCookie('token') ?? ''}`,
        ...(params.headers || {}),
      },
      body: params.body,
      params: params.params,
      responseType: params.responseType,
    })

    const result: SesionPeticionDatosResult<T> = response.data
    const mensaje = InterpreteMensajes(result)
    return {
      esCorrecto: true,
      datos: result.datos,
      mensaje,
    }
  } catch (err) {
    imprimir(err)
    const mensaje = InterpreteMensajes(err)
    return { esCorrecto: false, mensaje }
  }
}

export const sesionPeticionDatosPDF = async (params: {
  url: string
  formatoRespuesta: 'base64' | 'blobURL'
  tipo?: Method
}): Promise<
  SesionPeticionDatosResult<{
    base64?: string
    blobURL?: string
  }>
> => {
  try {
    if (!verificarToken(leerCookie('token') ?? '')) {
      await actualizarSesion()
    }

    const respuesta = await fetch(params.url, {
      headers: { Authorization: `Bearer ${leerCookie('token') ?? ''}` },
      method: params.tipo,
    })
    if (!respuesta.ok) {
      const data = await respuesta.json()
      if (data.mensaje) {
        throw new Error(data.mensaje)
      } else {
        throw new Error('Error al obtener el archivo PDF')
      }
    }
    const data = await respuesta.arrayBuffer()
    const blob = new Blob([data], { type: 'application/pdf' })

    if (params.formatoRespuesta === 'blobURL') {
      const blobURL = URL.createObjectURL(blob)
      return {
        esCorrecto: true,
        datos: { blobURL },
      }
    }

    if (params.formatoRespuesta === 'base64') {
      const base64: string = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.readAsDataURL(blob)
        reader.onloadend = () => {
          const base64String = reader.result as string
          resolve(base64String.substring(base64String.indexOf(',') + 1))
        }
      })
      return {
        esCorrecto: true,
        datos: { base64 },
      }
    }

    throw new Error('Opción no definida')
  } catch (err) {
    imprimir(err)
    const mensaje = InterpreteMensajes(err)
    return { esCorrecto: false, mensaje }
  }
}

export const sesionPeticionObtenerImagen = async (params: {
  url: string
  tipo?: Method
}): Promise<
  SesionPeticionDatosResult<{
    blobURL?: string
  }>
> => {
  try {
    if (!verificarToken(leerCookie('token') ?? '')) {
      await actualizarSesion()
    }

    const respuesta = await fetch(params.url, {
      headers: { Authorization: `Bearer ${leerCookie('token') ?? ''}` },
      method: params.tipo,
    })

    if (!respuesta.ok) {
      throw new Error('Error al obtener la imagen')
    }

    const contentType = respuesta.headers.get('Content-Type') ?? ''
    const data = await respuesta.arrayBuffer()
    const blob = new Blob([data], { type: contentType })

    const blobURL = URL.createObjectURL(blob)
    return {
      esCorrecto: true,
      datos: { blobURL },
    }
  } catch (err) {
    imprimir(err)
    const mensaje = InterpreteMensajes(err)
    return { esCorrecto: false, mensaje }
  }
}

export const obtenerImagenBlobURL = async (rutaImg?: string | null) => {
  if (!rutaImg) {
    return ''
  }
  const { esCorrecto, datos, mensaje } = await sesionPeticionObtenerImagen({
    url: rutaImg,
  })
  if (!esCorrecto || !datos?.blobURL) {
    imprimir(mensaje)
    return ''
  }
  return datos.blobURL
}

const actualizarSesion = async () => {
  const respuesta = await Servicios.post({
    url: `${Constantes.baseUrl}/token`,
    body: {
      token: leerCookie('token'),
    },
  })
  guardarCookie('token', respuesta.datos?.access_token)

  // Esperamos a que el token se haya registrado por completo en la cookie
  await delay(500)
}
