import childProcess from 'child_process'

import { IZXCVBNResult } from 'zxcvbn-typescript'
import packageJson from '../../package.json'
import { Constantes } from '@/config/Constantes'
import { leerCookie } from './cookies'
import { NextRequest } from 'next/server'

export type PersonaType = {
  nombres?: string | null
  primerApellido?: string | null
  segundoApellido?: string | null
}

export const delay = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const encodeBase64 = (data: string) => {
  return Buffer.from(data).toString('base64')
}
export const decodeBase64 = (data: string) => {
  return Buffer.from(data, 'base64').toString('ascii')
}

export const titleCase = (word: string) => {
  return word.length <= 1
    ? word.toUpperCase()
    : word
        .toLowerCase()
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
}

export const execChildProcess = async (comando: string) => {
  const childProcess = require('child_process')
  return await new Promise((resolve, reject) => {
    childProcess.exec(
      comando,
      (error: childProcess.ExecException, stdout: string, stderr: string) => {
        return error ? reject(stderr) : resolve(stdout)
      }
    )
  })
}

export const versionNumber = () => {
  return packageJson.version
}

export const siteName = () => {
  return Constantes.siteName ?? ''
}

export const seguridadPass = async (pass: string): Promise<IZXCVBNResult> => {
  const zxcvbnLib = (await import('zxcvbn-typescript')).default
  return zxcvbnLib(pass)
}

export const armarNombreCompleto = (persona: PersonaType): string => {
  const nombres = persona.nombres || ''
  const primerApellido = (persona.primerApellido ?? '') || ''
  const segundoApellido = (persona.segundoApellido ?? '') || ''
  return `${`${nombres} ${primerApellido}`.trim()} ${segundoApellido}`.trim()
}

export const removeUnderscore = (str: string): string => {
  return str.replace(/_/g, ' ')
}

export const removerEspacios = (str: string): string => {
  return str.replace(/\s/g, '')
}

export const obtenerUrl = (url?: string | null, withSlash = true) => {
  if (!url || url.length === 0) return withSlash ? '/' : ''
  const hasSlash = url[url.length - 1] === '/'
  if ((withSlash && hasSlash) || (!withSlash && !hasSlash)) return url
  if (withSlash && !hasSlash) {
    return `${url}/`
  }
  if (!withSlash && hasSlash) {
    const urlArr = Array.from(url)
    urlArr.pop()
    return urlArr.join('')
  }
  return `${url}`
}

/**
 * Crea un paginador a partir de un array
 * @param rows Lista de objetos
 * @param query parámetros enviados desde la url
 *
 * @example
 *
 *    /api/users?limite=10&pagina=1&q=some_search_value&_sort=nombre&_order=desc&estado=ACTIVO
 *
 *    return { rows, count }
 */
export const findAndCountResult = <T>(
  rows: T[],
  query: { [key: string]: string } = {}
): { rows: T[]; count: number; limit: number; page: number } => {
  const limit = Number(query.limite || '50')
  const page = Number(query.pagina || '1')
  const q = query.q

  let rowsFiltered = rows
  if (q) {
    rowsFiltered = rowsFiltered.filter(
      (item) => JSON.stringify(item).toLowerCase().indexOf(q.toLowerCase()) > 0
    )
  }

  const filters = Object.keys(query).filter(
    (key) => !['limite', 'pagina', 'q'].includes(key)
  )
  if (filters.length > 0) {
    filters.map((key) => {
      rowsFiltered = rowsFiltered.filter((item: any) => {
        const a = String(item[key].toLowerCase())
        const b = String(query[key].toLocaleLowerCase())
        return typeof item[key] === 'undefined' || a.indexOf(b) >= 0
      })
    })
  }

  const rowsPaginated = rowsFiltered.slice((page - 1) * limit, page * limit)
  return { rows: rowsPaginated, count: rowsFiltered.length, limit, page }
}

export const validarCite = (valueInput: string, esCiteDocumento?: boolean) => {
  // Verificamos que no tenga espacios
  const value = valueInput.toUpperCase()

  if (/\s/.test(value)) {
    return 'El CITE no debe contener espacios.'
  }

  // Divide el valor en partes basadas en la barra "/"
  const parts = value.split('/')

  const firstSegment = parts[0]
  const validSegments = ['HR', 'HRD', 'HRF']

  // Verifica el primer segmento del CITE
  if (validSegments.includes(firstSegment)) {
    if (esCiteDocumento) {
      return 'Este CITE corresponde a una hoja de ruta. Por favor, ingresa el CITE del documento.'
    }
  } else if (!esCiteDocumento) {
    return 'El CITE debe comenzar con HR, HRD, o HRF.'
  }

  // Verifica que cada parte no esté vacía
  if (parts.slice(0, -1).some((x) => x.trim() === '')) {
    return 'El CITE no es válido, existen segmentos vacíos o barras dobles (//).'
  }

  // Verifica que haya al menos 4 segmentos
  if (parts.length < 4) {
    return 'El CITE no es válido, asegúrate de que esté completo.'
  }

  // Obtén el último segmento
  const lastSegment = parts[parts.length - 1]
  const year = parseInt(lastSegment, 10)

  // Verifica que el último segmento sea un número de 4 dígitos
  if (lastSegment.length !== 4 || isNaN(year) || year <= 2000) {
    return 'El CITE debe terminar con un año que sea válido.'
  }

  return true
}

export const validarCodigoVerificacion = (valueInput: string) => {
  const value = valueInput.toUpperCase()

  // Verificamos que no tenga espacios
  if (/\s/.test(value)) {
    return 'El código no debe contener espacios.'
  }

  // Verificamos que la longitud mínima sea 6 caracteres
  if (value.length < 6) {
    return 'El código debe tener al menos 6 caracteres.'
  }

  return true
}

export const obtenerRutaPrincipal = (req?: NextRequest) => {
  if (req) {
    const rutaPrincipal = req.cookies.get('rutaPrincipal')
    return rutaPrincipal?.value || '/admin/home'
  }

  const rutaPrincipal = leerCookie('rutaPrincipal')
  return rutaPrincipal || '/admin/home'
}

export const normalizeString = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const esDispositivoTactil = () => {
  const tieneMouse = window.matchMedia('(pointer: fine)').matches
  if (tieneMouse) {
    return false // Da prioridad a los dispositivos con mouse
  }
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  )
}

export function obtenerValorDeObjeto<T = unknown>({
  attributeName,
  values,
}: {
  values: { [key: string]: unknown } | undefined
  attributeName: string
}): T | null {
  for (const key in values) {
    if (key.startsWith(attributeName)) {
      return values[key] as T
    }
  }
  return null
}
