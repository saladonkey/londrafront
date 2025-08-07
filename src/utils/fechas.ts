import dayjs, { ManipulateType } from 'dayjs'
import { imprimir } from '@/utils/imprimir'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

// Agregar el plugin relativeTime a Dayjs
dayjs.extend(relativeTime)

// Configurar el idioma español como predeterminado en Dayjs
dayjs.locale('es')

export const stringToDate = (fecha: string, formatoInicial: string): Date => {
  return dayjs(fecha, formatoInicial, true).toDate()
}

export const validarFechaFormato = (date: string, format: string) => {
  imprimir(`${date} -> ${dayjs(date).format(format)}`)
  return dayjs(dayjs(date).format(format), format, true).isValid()
}

export const formatoFecha = (fecha: string, formatoNuevo: string): string => {
  imprimir(`${fecha} -> ${formatoNuevo}:${dayjs(fecha).format(formatoNuevo)}`)
  return dayjs(fecha).format(formatoNuevo)
}

export const formatoLiteral = (fecha: Date) => {
  // Crear un objeto Date para representar una fecha
  // Convertir el objeto Date a un objeto Dayjs
  const fechaDayjs = dayjs(fecha)

  if (!fechaDayjs.isValid()) {
    return 'Fecha inválida'
  }

  // Obtener la diferencia relativa al tiempo actual
  return fechaDayjs.fromNow()
}

// función que genera fecha con un formato
export const generarFechaAnterior = (
  value: number,
  unit: ManipulateType,
  formato: string
): string => dayjs().subtract(value, unit).format(formato)

/**
 * Formatea una fecha en el formato especificado (valor por defecto: 'D [de] MMMM [de] YYYY')
 * @param fechaHoraStr
 * @param formatoSalida
 * @returns
 */
export const formatearFecha = (
  fechaHoraStr: string,
  formatoSalida = 'D [de] MMMM [de] YYYY'
): string => {
  const formatos = ['YYYY-MM-DD HH:mm:ss', 'YYYY-MM-DD', 'DD/MM/YYYY']

  const formatoValido = formatos.find((formato) =>
    dayjs(fechaHoraStr, formato, true).isValid()
  )

  return formatoValido
    ? dayjs(fechaHoraStr, formatoValido).format(formatoSalida)
    : fechaHoraStr
}

type FormatoFecha =
  | 'D [de] MMMM [de] YYYY [a las] HH:mm'
  | 'D [de] MMMM [de] YYYY'
  | 'DD/MM/YYYY HH:mm'
  | 'DD/MM/YYYY'
  | 'HH:mm'

export const obtenerFecha = (
  fechaEntrada: string | undefined | null,
  formatoFecha: FormatoFecha
) => {
  const posiblesFormatos = [
    'DD/MM/YYYY HH:mm:ss',
    'YYYY/MM/DD HH:mm:ss',
    'YYYY-MM-DD HH:mm:ss',
    'DD-MM-YYYY HH:mm:ss',
    'DD/MM/YYYY HH:mm',
    'YYYY/MM/DD HH:mm',
    'YYYY-MM-DD HH:mm',
    'DD-MM-YYYY HH:mm',
    'DD/MM/YYYY',
    'YYYY/MM/DD',
    'YYYY-MM-DD',
    'DD-MM-YYYY',
    'HH:mm:ss',
    'HH:mm',
  ]

  const fecha = dayjs(fechaEntrada, posiblesFormatos, true)

  if (!fechaEntrada || !fecha.isValid()) {
    return 'Fecha inválida'
  }

  const formatosSalida: Record<FormatoFecha, string> = {
    'D [de] MMMM [de] YYYY [a las] HH:mm':
      'D [de] MMMM [de] YYYY [a las] HH:mm',
    'D [de] MMMM [de] YYYY': 'D [de] MMMM [de] YYYY',
    'DD/MM/YYYY HH:mm': 'DD/MM/YYYY HH:mm',
    'DD/MM/YYYY': 'DD/MM/YYYY',
    'HH:mm': 'HH:mm',
  }
  if (!(formatoFecha in formatosSalida)) {
    return 'Formato inválido'
  }
  return fecha.format(formatosSalida[formatoFecha])
}

export const diasActivos = (
  DateIni?: string | null,
  DateFin?: string | null
): string => {
  if (!DateIni) return ''

  const fechaInicio = dayjs(DateIni)
  let fechaFin = dayjs()

  if (DateFin) {
    const fechaA = dayjs(DateFin)
    fechaFin = fechaFin < fechaA ? fechaFin : fechaA
  }
  // Diferencia en días
  const diasActivos = fechaFin.diff(fechaInicio, 'day')

  return ` ${diasActivos} dias con acceso.`
}
